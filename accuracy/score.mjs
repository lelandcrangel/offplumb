// Scores Offplumb against the answer key: of what it reports, how much is right, and whether
// anything that was right has gone missing or anything known to be wrong has come back.
//
//   node accuracy/score.mjs            compares with scores.json, and fails if it got worse
//   node accuracy/score.mjs --update   records what it is now
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, relative, sep } from 'node:path';
import { check, loadConfig } from '../packages/core/dist/index.js';

const here = import.meta.dirname;
const CONFIGS = join(here, '..', 'examples', 'systems');
const SYSTEMS = join(here, '..', '..', 'systems');
const SAVED = join(here, 'scores.json');
const LABELS = ['bug', 'drift', 'taste', 'false', 'unclear'];
const RIGHT = new Set(['bug', 'drift']);
const WEIGHT = { none: 0, warning: 1, error: 2 };

const keyOf = ({ rule, file, line, property, value }) => [rule, file, line, property, value ?? ''].join(' | ');
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));

const now = {};
const rows = [];
const totals = { error: 0, warning: 0 };
for (const file of readdirSync(join(here, 'key')).sort()) {
  const system = basename(file, '.json');
  const reported = new Map();
  for (const finding of check(loadConfig(join(CONFIGS, file))).findings) {
    totals[finding.severity]++;
    const at = { ...finding, file: relative(SYSTEMS, finding.file).split(sep).join('/') };
    reported.set(keyOf(at), finding.severity);
  }
  now[system] = {};
  for (const entry of read(join(here, 'key', file))) {
    if (!LABELS.includes(entry.label) || !entry.why) throw new Error(`${file}: ${keyOf(entry)} needs a label and a reason.`);
    const key = keyOf(entry);
    if (key in now[system]) throw new Error(`${file}: ${key} is there twice.`);
    now[system][key] = reported.get(key) ?? 'none';
    rows.push({ system, key, rule: entry.rule, label: entry.label, why: entry.why, now: now[system][key] });
  }
}

/** A rule at a severity, with how many of its labeled findings are right. */
const groups = {};
for (const row of rows) {
  if (row.now === 'none') continue;
  const group = (groups[`${row.rule} (${row.now})`] ??= Object.fromEntries(LABELS.map((label) => [label, 0])));
  group[row.label]++;
}
const share = (group) => {
  const judged = LABELS.filter((label) => label !== 'unclear').reduce((sum, label) => sum + group[label], 0);
  const right = [...RIGHT].reduce((sum, label) => sum + group[label], 0);
  return judged ? `${Math.round((right / judged) * 100)}% of ${judged}` : '-';
};
const table = Object.fromEntries(Object.entries(groups).sort().map(([name, group]) => [name, { ...group, right: share(group) }]));
for (const severity of ['error', 'warning']) {
  const all = Object.fromEntries(LABELS.map((label) => [label, rows.filter((row) => row.now === severity && row.label === label).length]));
  table[`every ${severity}`] = { ...all, right: share(all) };
}
console.table(table);
const real = rows.filter((row) => RIGHT.has(row.label));
console.log(`Of ${real.length} known to be right, ${real.filter((row) => row.now !== 'none').length} are reported.`);
console.log(`${totals.error} errors and ${totals.warning} warnings in all. The key has ${rows.length} of them, drawn at random within each rule and system.`);

if (process.argv.includes('--update')) {
  writeFileSync(SAVED, `${JSON.stringify({ totals, reported: now }, null, 1)}\n`);
  console.log('Recorded.');
} else if (existsSync(SAVED)) {
  const before = read(SAVED).reported;
  const worse = rows.filter((row) => {
    const was = before[row.system]?.[row.key];
    if (was === undefined) return false;
    if (RIGHT.has(row.label)) return WEIGHT[row.now] < WEIGHT[was] && row.now === 'none';
    return row.label !== 'unclear' && WEIGHT[row.now] > WEIGHT[was];
  });
  for (const row of worse) {
    const was = before[row.system][row.key];
    console.log(`Worse: ${row.system}: ${row.key}\n    ${row.label} (${row.why}) It was ${was} and is ${row.now}.`);
  }
  const unsaved = rows.filter((row) => before[row.system]?.[row.key] !== row.now);
  if (worse.length) process.exitCode = 1;
  else if (unsaved.length) {
    console.log(`${unsaved.length} have changed for the better, or are new. Record them with --update, so they can't go back.`);
    process.exitCode = 1;
  }
}
