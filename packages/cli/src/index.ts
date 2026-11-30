#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { relative } from 'node:path';
import { check, healthScore, loadConfig, type Report } from '@driftwarden/core';

const HELP = `driftwarden — catch design-system drift before it ships

Usage:
  driftwarden check [--config <file>] [--json]

Options:
  --config <file>  Config file (default: driftwarden.config.json)
  --json           Print the report as JSON
  --help           Show this message
`;

function printText(report: Report) {
  const cwd = process.cwd();
  const errors = report.findings.filter((finding) => finding.severity === 'error');
  const warnings = report.findings.filter((finding) => finding.severity === 'warning');
  // Errors last, so they're what's on screen when the list is long.
  for (const finding of [...warnings, ...errors]) {
    const where = `${relative(cwd, finding.file)}:${finding.line}`;
    console.log(`\n${finding.severity === 'error' ? '✖' : '⚠'} ${finding.property}  [${finding.rule}]`);
    console.log(`  ${where}`);
    console.log(`  ${finding.message}`);
  }
  const { checked, themeAware, allowed } = report.stats;
  const count = (total: number, noun: string) => `${total} ${noun}${total === 1 ? '' : 's'}`;
  console.log(
    `\n${errors.length === 0 ? '✔' : '✖'} ${count(errors.length, 'problem')}, ` +
      `${count(warnings.length, 'warning')} · ` +
      `${checked} color aliases checked, ${themeAware} follow the theme, ${allowed} allowed · ` +
      `health ${healthScore(report)}/100`,
  );
}

function main(argv: string[]) {
  const [command, ...rest] = argv;
  if (!command || command === '--help' || command === 'help') {
    console.log(HELP);
    return 0;
  }
  if (command !== 'check') {
    console.error(`Unknown command: ${command}\n\n${HELP}`);
    return 2;
  }

  const configIndex = rest.indexOf('--config');
  const configPath = configIndex === -1 ? 'driftwarden.config.json' : rest[configIndex + 1];
  if (!configPath || !existsSync(configPath)) {
    console.error(`Config not found: ${configPath ?? '(missing value)'}`);
    return 2;
  }

  const report = check(loadConfig(configPath));
  if (rest.includes('--json')) {
    console.log(JSON.stringify({ ...report, health: healthScore(report) }, null, 2));
  } else {
    printText(report);
  }
  return report.findings.some((finding) => finding.severity === 'error') ? 1 : 0;
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 2;
}
