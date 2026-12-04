#!/usr/bin/env node
import { existsSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { byCause, check, detect, healthScore, loadConfig, reportHtml, type Finding, type Report } from '@offplumb/core';

const HELP = `offplumb — You built a system. Code strays from it. This finds where.

Usage:
  offplumb init [--force]           Write a config for a Docusaurus, VitePress, Starlight or Mantine project
  offplumb check [--config <file>] [--diff <base>] [--strict] [--json] [--html <file>]
  offplumb mcp [--config <file>]    The MCP server, for a coding agent to start

Options:
  --config <file>  Config file (default: offplumb.config.json)
  --diff <base>    Report only what changed since a branch or commit
  --strict         Report colors that are more often meant than not, too
  --json           Print the report as JSON
  --html <file>    Write the report as a page to open in a browser, too
  --version        Print the version
  --force          With init, replace a config that's already there
  --help           Show this message

How to write a config: https://offplumb.com/docs/
`;

declare const OFFPLUMB_VERSION: string;

/** Writes a config for each site or app it knows how to read. */
function init(force: boolean): number {
  const cwd = process.cwd();
  const found = detect(cwd);
  if (!found.length) {
    console.error(
      "Found no Docusaurus, VitePress, Starlight or Mantine project here, so there's nothing to read the config from.\n" +
        'To write one by hand: https://offplumb.com/docs/config/',
    );
    return 2;
  }
  let written = 0;
  for (const { system, dir, config, notes } of found) {
    const where = relative(cwd, dir) || '.';
    const file = join(dir, 'offplumb.config.json');
    const name = relative(cwd, file);
    console.log(`\n${system}${where === '.' ? '' : ` in ${where}`}`);
    if (!config) {
      for (const note of notes) console.log(`  ${note}`);
      continue;
    }
    if (existsSync(file) && !force) {
      console.log(`  ${name} is already there, so it was left alone. --force replaces it.`);
      continue;
    }
    writeFileSync(file, JSON.stringify(config, null, 2) + '\n');
    written++;
    const styles = config.styles!;
    const folders = styles.length > 3 ? `${styles.length} places, such as ${styles.slice(0, 3).join(', ')}` : styles.join(', ');
    const scripts = config.css!.filter((file) => /\.[cm]?[jt]sx?$/.test(file));
    const theme = scripts.length ? `, the Mantine theme in ${scripts.join(' and ')}` : '';
    console.log(`  Wrote ${name}: the tokens in ${config.css![0]}${theme}, themes ${config.themes.map((theme) => theme.name).join(' and ')}, and the styles in ${folders}.`);
    for (const note of notes) console.log(`  ${note}`);
    console.log(`  Run: npx offplumb check${name === 'offplumb.config.json' ? '' : ` --config ${name}`}`);
  }
  return written ? 0 : 2;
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
  if (command === 'init') {
    const unknown = rest.find((arg) => arg !== '--force');
    if (unknown) {
      console.error(`Unknown option: ${unknown}\n\n${HELP}`);
      return 2;
    }
    return init(rest.includes('--force'));
  }
  if (command !== 'check') {
    console.error(`Unknown command: ${command}\n\n${HELP}`);
    return 2;
  }

  const known = new Set(['--config', '--diff', '--strict', '--json', '--html']);
  const option = (name: string) => {
    const index = rest.indexOf(name);
    return index === -1 ? undefined : (rest[index + 1] ?? '');
  };
  const values = new Set([option('--config'), option('--diff'), option('--html')]);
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
  const html = option('--html');
  if (html !== undefined && (!html || html.startsWith('-'))) {
    console.error('--html needs a file to write the page to, such as offplumb-report.html.');
    return 2;
  }
  const configPath = option('--config') ?? 'offplumb.config.json';
  if (!configPath || !existsSync(configPath)) {
    console.error(
      `Config not found: ${configPath || '(missing value)'}\n\n` +
        'It says where your tokens are and how your themes are told apart. In a Docusaurus, VitePress,\n' +
        'Starlight or Mantine project, `offplumb init` writes one. To write one by hand:\n' +
        'https://offplumb.com/docs/',
    );
    return 2;
  }

  const config = loadConfig(configPath);
  const report = check(config, { diff, strict: rest.includes('--strict') });
  const json = rest.includes('--json');
  if (json) {
    console.log(JSON.stringify({ ...report, health: healthScore(report) }, null, 2));
  } else {
    printText(report);
  }
  if (html) {
    const date = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    writeFileSync(html, reportHtml(report, { root: process.cwd(), project: basename(config.root ?? process.cwd()), configRoot: config.root, config: configPath, version: OFFPLUMB_VERSION, date }));
    // With --json, what's printed has to stay JSON.
    (json ? console.error : console.log)(`\nThe report, to open in a browser: ${resolve(html)}`);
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
