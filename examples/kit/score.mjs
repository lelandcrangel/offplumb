// What Offplumb catches of the strays in the kit, and what it says of what's fine.
//
//   node examples/kit/score.mjs              compares with scores.json, and fails if it got worse
//   node examples/kit/score.mjs --update     records what it is now
//   node examples/kit/score.mjs button tabs  only those, with each stray that was missed
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { check, loadConfig } from '../../packages/core/dist/index.js';

const here = import.meta.dirname;
const SAVED = join(here, 'scores.json');
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const key = read(join(here, 'strays.json'));
const only = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
const names = Object.keys(key).filter((name) => !only.length || only.includes(name));

const clean = check(loadConfig(join(here, 'on-system.config.json')), { strict: true }).findings;
const findings = check(loadConfig(join(here, 'strayed.config.json'))).findings;

const tidy = (value) => (value ?? '').toLowerCase().replace(/\s+/g, '');
const isOf = (entry, finding) => {
  if (finding.property !== entry.property || entry.line < finding.line || entry.line > finding.endLine) return false;
  const [a, b] = [tidy(entry.value), tidy(finding.value)];
  return !b || a.includes(b) || b.includes(a);
};

const now = {};
const rows = {};
const missed = [];
const alarms = [];
for (const name of names) {
  const here = findings.filter(({ file }) => basename(file, '.css') === name);
  const used = new Set();
  const caught = { error: 0, warning: 0 };
  now[name] = {};
  for (const entry of key[name].strays) {
    const matches = here.filter((finding) => isOf(entry, finding));
    matches.forEach((finding) => used.add(finding));
    // What it makes go wrong somewhere else.
    for (const { line, property } of entry.also ?? []) here.filter((finding) => finding.line === line && finding.property === property).forEach((finding) => used.add(finding));
    const worst = matches.some(({ severity }) => severity === 'error') ? 'error' : matches.length ? 'warning' : 'none';
    if (worst === 'none') missed.push([name, entry]);
    else caught[worst]++;
    now[name][`stray ${entry.line} ${entry.property} ${entry.value}`] = worst;
  }
  for (const entry of key[name].decoys) {
    const matches = here.filter((finding) => !used.has(finding) && isOf(entry, finding));
    matches.forEach((finding) => used.add(finding));
    const worst = matches.some(({ severity }) => severity === 'error') ? 'error' : matches.length ? 'warning' : 'none';
    if (worst !== 'none') alarms.push([name, matches[0], entry.why]);
    now[name][`decoy ${entry.line} ${entry.property} ${entry.value}`] = worst;
  }
  const rest = here.filter((finding) => !used.has(finding));
  rest.forEach((finding) => alarms.push([name, finding, 'not on the list']));
  rows[name] = { strays: key[name].strays.length, errors: caught.error, warnings: caught.warning, missed: key[name].strays.length - caught.error - caught.warning, decoys: key[name].decoys.length, 'false alarms': alarms.filter(([of]) => of === name).length };
}
const sum = (column) => Object.values(rows).reduce((total, row) => total + row[column], 0);
rows.all = Object.fromEntries(['strays', 'errors', 'warnings', 'missed', 'decoys', 'false alarms'].map((column) => [column, sum(column)]));
console.table(rows);
console.log(`Caught ${rows.all.errors + rows.all.warnings} of ${rows.all.strays}, with ${rows.all['false alarms']} false alarms. The components on the system have ${clean.length} findings.`);
if (only.length || process.argv.includes('--list')) {
  for (const [name, { line, property, value, kind, why }] of missed) console.log(`Missed: ${name}.css:${line}  ${property}: ${value}  (${kind}) ${why}`);
  for (const [name, { severity, line, rule, property, value }, why] of alarms) console.log(`False alarm: ${name}.css:${line}  ${severity} ${rule}  ${property}: ${value ?? ''}  (${why})`);
}

if (clean.length) process.exitCode = 1;
if (process.argv.includes('--update')) {
  writeFileSync(SAVED, `${JSON.stringify(now, null, 1)}\n`);
  console.log('Recorded.');
} else if (!only.length && existsSync(SAVED)) {
  const WEIGHT = { none: 0, warning: 1, error: 2 };
  const before = read(SAVED);
  for (const name of names) {
    for (const [entry, is] of Object.entries(now[name])) {
      const was = before[name]?.[entry];
      if (was === is) continue;
      const isWorse = entry.startsWith('stray') ? WEIGHT[is] < WEIGHT[was] : WEIGHT[is] > WEIGHT[was];
      console.log(`${isWorse ? 'Worse' : 'Better, or new. Record it with --update'}: ${name}: ${entry}. It was ${was} and is ${is}.`);
      process.exitCode = 1;
    }
  }
}
