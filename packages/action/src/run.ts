import { appendFileSync, readFileSync, realpathSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { check, healthScore, loadConfig } from '@offplumb/core';
import type { Finding, Report } from '@offplumb/core';
import { chooseBase, type Event } from './base.js';
import { annotation, cell } from './commands.js';

/** GitHub shows ten annotations of each kind for a step, so the rest would go nowhere. */
const ANNOTATIONS = 10;

/** A job summary has a size limit, and a longer table than this isn't read. */
const ROWS = 100;

type Environment = Record<string, string | undefined>;

const input = (env: Environment, name: string, fallback = '') =>
  env[`INPUT_${name.toUpperCase()}`]?.trim() || fallback;

function readEvent(env: Environment): Event {
  let payload: Event['payload'] = {};
  try {
    if (env.GITHUB_EVENT_PATH) payload = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8')) as Event['payload'];
  } catch {
    // Without it there's less to choose a base from, and that's all.
  }
  return {
    name: env.GITHUB_EVENT_NAME ?? '',
    sha: env.GITHUB_SHA ?? '',
    ref: env.GITHUB_REF ?? '',
    baseRef: env.GITHUB_BASE_REF ?? '',
    payload,
  };
}

const plural = (total: number, noun: string) => `${total} ${noun}${total === 1 ? '' : 's'}`;

const real = (path: string) => {
  try {
    return realpathSync(path);
  } catch {
    return path;
  }
};

function summary(report: Report, pathOf: (file: string) => string, headline: string): string {
  const lines = [`### Offplumb`, '', headline, ''];
  if (report.findings.length) {
    lines.push('| | Where | What | Why |', '| --- | --- | --- | --- |');
    for (const finding of report.findings.slice(0, ROWS)) {
      const what = finding.value === undefined ? finding.property : `${finding.property}: ${finding.value}`;
      const because = finding.because
        ? ` This line didn't change; ${finding.because.join(', ') || 'a token it rests on'} did.`
        : '';
      const where = `${pathOf(finding.file)}:${finding.line}`;
      lines.push(
        `| ${finding.severity === 'error' ? 'Error' : 'Warning'} | ${cell(where)} | ${cell(what)} | ${cell(finding.message + because)} |`,
      );
    }
    if (report.findings.length > ROWS) lines.push('', `And ${report.findings.length - ROWS} more.`);
    lines.push('');
  }
  return lines.join('\n');
}

/** Runs the action. Returns the exit code. */
export function run(env: Environment, print: (line: string) => void): number {
  const workspace = real(env.GITHUB_WORKSPACE || process.cwd());
  const directory = resolve(workspace, input(env, 'working-directory', '.'));
  const failOn = input(env, 'fail-on', 'error');
  if (!['error', 'warning', 'never'].includes(failOn)) {
    print(annotation('error', `fail-on is "${failOn}". It can be error, warning or never.`));
    return 1;
  }

  let report: Report;
  let base: string | undefined;
  try {
    const config = loadConfig(resolve(directory, input(env, 'config', 'offplumb.config.json')));
    base = chooseBase(input(env, 'base'), readEvent(env), config.root!);
    report = check(config, { diff: base });
  } catch (error) {
    print(annotation('error', error instanceof Error ? error.message : String(error), { title: 'Offplumb' }));
    return 1;
  }

  const order = { error: 0, warning: 1 };
  report.findings.sort((a, b) => order[a.severity] - order[b.severity]);
  const errors = report.findings.filter((finding) => finding.severity === 'error');
  const warnings = report.findings.filter((finding) => finding.severity === 'warning');

  /** Annotations go by paths in the repository, and only for files that are in it. */
  const inside = (file: string) => {
    const path = relative(workspace, file);
    return path && !path.startsWith('..') && !isAbsolute(path) ? path.split(sep).join('/') : undefined;
  };
  const pathOf = (file: string) => inside(file) ?? file;

  const annotate = (findings: Finding[]) => {
    for (const { severity, rule, message, file, line, endLine, because } of findings.slice(0, ANNOTATIONS)) {
      const cause = because ? ` (${because.join(', ') || 'a token it rests on'} changed.)` : '';
      const place = inside(file);
      print(
        annotation(severity, message + cause, {
          ...(place ? { file: place, line, endLine: endLine > line ? endLine : undefined } : {}),
          title: `Offplumb: ${rule}`,
        }),
      );
    }
    if (findings.length > ANNOTATIONS) {
      print(`${findings.length - ANNOTATIONS} more ${findings[0]!.severity}s are in the job summary.`);
    }
  };
  annotate(errors);
  annotate(warnings);

  const notes = [
    ...report.unreadable.map(({ file, line, reason }) => `Not read: ${pathOf(file)}:${line} (${reason})`),
    ...(report.diff?.untracked ?? []).map(
      (file) => `Git doesn't track ${pathOf(file)}, so changes to it can't be seen. List its source.`,
    ),
    ...(report.diff?.baseUnreadable
      ? [`The tokens at the base couldn't be read, so only changed lines were checked: ${report.diff.baseUnreadable}`]
      : []),
  ];
  for (const note of notes.slice(0, ANNOTATIONS)) print(annotation('notice', note, { title: 'Offplumb' }));

  const scope = report.diff
    ? ` in this change. ${plural(report.diff.elsewhere, 'other finding')} not from it.`
    : `. Health ${healthScore(report)}/100.`;
  const headline = `${plural(errors.length, 'error')} and ${plural(warnings.length, 'warning')}${scope}`;
  print(headline);

  if (env.GITHUB_STEP_SUMMARY) {
    const extra = notes.length ? `${notes.map((note) => `- ${cell(note)}`).join('\n')}\n` : '';
    appendFileSync(env.GITHUB_STEP_SUMMARY, `${summary(report, pathOf, headline)}${extra}\n`);
  }
  if (env.GITHUB_OUTPUT) {
    const json = JSON.stringify({ ...report, health: healthScore(report) });
    const mark = randomUUID();
    const limit = 900_000; // GitHub takes up to 1 MB for a step's outputs.
    appendFileSync(
      env.GITHUB_OUTPUT,
      `errors=${errors.length}\nwarnings=${warnings.length}\n` +
        (json.length < limit ? `report<<${mark}\n${json}\n${mark}\n` : ''),
    );
  }

  if (failOn === 'never') return 0;
  return errors.length || (failOn === 'warning' && warnings.length) ? 1 : 0;
}
