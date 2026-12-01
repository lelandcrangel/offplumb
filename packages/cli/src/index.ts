#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { relative } from 'node:path';
import { check, healthScore, loadConfig, type Finding, type Report } from '@offplumb/core';

const HELP = `offplumb — catch design-system drift before it ships

Usage:
  offplumb check [--config <file>] [--diff <base>] [--strict] [--json]
  offplumb mcp [--config <file>]    The MCP server, for a coding agent to start

Options:
  --config <file>  Config file (default: offplumb.config.json)
  --diff <base>    Report only what changed since a branch or commit
  --strict         Report colors that are more often meant than not, too
  --json           Print the report as JSON
  --version        Print the version
  --help           Show this message

How to write a config: https://github.com/lelandcrangel/offplumb#usage
`;

declare const OFFPLUMB_VERSION: string;

/** Findings with one cause, together, in the order they come. */
function byCause(findings: Finding[]): [Finding, ...Finding[]][] {
  const groups = new Map<unknown, [Finding, ...Finding[]]>();
  for (const finding of findings) {
    const key = finding.cause === undefined || finding.because ? finding : `${finding.severity} ${finding.cause}`;
    const group = groups.get(key);
    if (group) group.push(finding);
    else groups.set(key, [finding]);
  }
  return [...groups.values()];
}

function printText(report: Report) {
  const cwd = process.cwd();
  const errors = report.findings.filter((finding) => finding.severity === 'error');
  const warnings = report.findings.filter((finding) => finding.severity === 'warning');
  // Errors last, so they're what's on screen when the list is long.
  for (const [finding, ...others] of byCause([...warnings, ...errors])) {
    const place = ({ file, line }: Finding) => `${relative(cwd, file)}:${line}`;
    const where =
      place(finding) +
      (others.length ? `, and ${others.length} more like it` + (others.length > 3 ? ', such as ' : ': ') + others.slice(0, 3).map(place).join(', ') : '');
    const what = finding.value === undefined ? finding.property : `${finding.property}: ${finding.value}`;
    console.log(`\n${finding.severity === 'error' ? '✖' : '⚠'} ${what}  [${finding.rule}]`);
    console.log(`  ${where}`);
    console.log(`  ${finding.message}`);
    if (finding.because) {
      const cause = finding.because.join(', ') || 'a token it rests on';
      console.log(`  This line didn't change, but this wasn't so before ${cause} did.`);
    }
  }
  for (const { file, line, reason } of report.unreadable) {
    console.log(`\n? ${relative(cwd, file)}:${line} couldn't be read: ${reason}`);
  }
  const count = (total: number, noun: string) => `${total} ${noun}${total === 1 ? '' : 's'}`;
  const result =
    `\n${errors.length === 0 ? '✔' : '✖'} ${count(errors.length, 'problem')}, ` +
    `${count(warnings.length, 'warning')}`;
  if (report.diff) {
    const { base, elsewhere, untracked, baseUnreadable } = report.diff;
    if (baseUnreadable) {
      console.log(`\n? The tokens at ${base} couldn't be read, so only changed lines were checked: ${baseUnreadable}`);
    }
    for (const file of untracked) {
      console.log(`\n? git doesn't track ${relative(cwd, file)}, so changes to it can't be seen. List its source.`);
    }
    console.log(`${result} since ${base} · ${elsewhere} more not from this change`);
    return;
  }
  const { checked, themeAware, styles } = report.stats;
  const allowed = report.stats.allowed + styles.allowed;
  const coverage = [
    ...(checked ? [`${checked} color aliases checked, ${themeAware} follow the theme`] : []),
    ...(styles.checked ? [`${styles.checked} style declarations checked`] : []),
  ];
  console.log(
    `${result} · ` +
      `${[...coverage, `${allowed} allowed`].join(', ')} · ` +
      `health ${healthScore(report)}/100`,
  );
  if (report.maybes) console.log(`${count(report.maybes, 'color')} may or may not be meant. See ${report.maybes === 1 ? 'it' : 'them'} with --strict.`);
}

async function main(argv: string[]): Promise<number | undefined> {
  const [command, ...rest] = argv;
  if (command === '--version' || command === '-v') {
    console.log(OFFPLUMB_VERSION);
    return 0;
  }
  if (command === 'mcp') {
    // Read only now, so a check doesn't wait for it. It sets the exit code, and keeps going.
    const { serve } = await import('@offplumb/mcp-server/serve');
    await serve(rest, 'offplumb mcp');
    return undefined;
  }
  if (!command || command === '--help' || command === '-h' || command === 'help') {
    console.log(HELP);
    return 0;
  }
  if (command !== 'check') {
    console.error(`Unknown command: ${command}\n\n${HELP}`);
    return 2;
  }

  const known = new Set(['--config', '--diff', '--strict', '--json']);
  const option = (name: string) => {
    const index = rest.indexOf(name);
    return index === -1 ? undefined : (rest[index + 1] ?? '');
  };
  const values = new Set([option('--config'), option('--diff')]);
  const unknown = rest.find((arg) => !known.has(arg) && !values.has(arg));
  if (unknown) {
    console.error(`Unknown option: ${unknown}\n\n${HELP}`);
    return 2;
  }
  const diff = option('--diff');
  if (diff !== undefined && (!diff || diff.startsWith('-'))) {
    console.error('--diff needs a branch or commit to compare with, such as origin/main.');
    return 2;
  }
  const configPath = option('--config') ?? 'offplumb.config.json';
  if (!configPath || !existsSync(configPath)) {
    console.error(
      `Config not found: ${configPath || '(missing value)'}\n\n` +
        'It says where your tokens are and how your themes are told apart. To write one:\n' +
        'https://github.com/lelandcrangel/offplumb#usage',
    );
    return 2;
  }

  const report = check(loadConfig(configPath), { diff, strict: rest.includes('--strict') });
  if (rest.includes('--json')) {
    console.log(JSON.stringify({ ...report, health: healthScore(report) }, null, 2));
  } else {
    printText(report);
  }
  return report.findings.some((finding) => finding.severity === 'error') ? 1 : 0;
}

try {
  const code = await main(process.argv.slice(2));
  if (code !== undefined) process.exitCode = code;
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 2;
}
