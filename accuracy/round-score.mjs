// Scores a judged round, and the current build against the answer key and the kit, in one go.
// It is the only thing that says whether a round or a fix went well, so agents can't write to it
// (.claude/hooks/guard.mjs), and it reads the build as it is rather than anything an agent says about it.
//
//   node accuracy/round-score.mjs <round folder>
//       Counts the readers' labels on the drawn sample: errors right of judged, by kind of rule,
//       and warnings right. Writes them to <round>/score.json.
//   node accuracy/round-score.mjs <round folder> --recount <folder of <project>.json from a newer build>
//       The same sample, joined to what the newer build reports for each finding. Writes
//       <round>/score-recount.json. Fails if an error the readers judged right is no longer an error.
//
// Either way it also runs the key (accuracy/score.mjs) and the kit (examples/kit/score.mjs) on the
// build in packages/*/dist, and fails if either got worse than what they have recorded. It fails,
// too, if the build is older than the source, if a project's labels are missing, or if a label
// isn't one of the five.
//
// Exit codes: 0 fine, 1 something got worse, 2 the round can't be scored as it is, 3 build first.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const REPO = resolve(import.meta.dirname, '..');
const LABELS = ['bug', 'drift', 'taste', 'false', 'unclear'];
const RIGHT = new Set(['bug', 'drift']);
const KIND = {
  'off-scale': 'sizes',
  'wrong-scale': 'sizes',
  'unknown-token': 'unknown tokens',
  'raw-color': 'colors',
  'primitive-color': 'colors',
  'theme-static-color': 'colors',
  'theme-collapse': 'colors',
  'theme-contrast': 'colors',
  'invalid-color': 'colors',
  'stale-twin': 'colors',
};

const args = process.argv.slice(2);
const round = args[0] && !args[0].startsWith('--') ? resolve(args[0]) : null;
const at = args.indexOf('--recount');
const recount = at >= 0 ? resolve(args[at + 1] ?? '') : null;
const problems = [];
const worse = [];
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const fraction = ([right, judged]) => `${right} of ${judged}`;

if (!round) {
  console.error('Usage: node accuracy/round-score.mjs <round folder> [--recount <folder>]');
  process.exit(2);
}

// The build has to be the source as it is, or the key and the kit score something else.
const newest = (dir) => {
  let time = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    time = Math.max(time, entry.isDirectory() ? newest(path) : statSync(path).mtimeMs);
  }
  return time;
};
for (const pkg of ['core', 'cli']) {
  const built = join(REPO, 'packages', pkg, 'dist', 'index.js');
  if (!existsSync(built) || statSync(built).mtimeMs < newest(join(REPO, 'packages', 'core', 'src'))) {
    console.error(`packages/${pkg}/dist is older than packages/core/src. Run npm run build first.`);
    process.exit(3);
  }
}

// The sample, what each finding was when it was drawn, and the readers' labels.
const input = read(join(round, 'judge-input.json'));
const hidden = Object.fromEntries(read(join(round, 'judge-hidden.json')).map((x) => [x.id, x]));
const rows = [];
for (const [project, items] of Object.entries(input)) {
  if (!items.length) continue;
  const path = join(round, `judged-${project}.json`);
  if (!existsSync(path)) {
    problems.push(`No labels for ${project} (judged-${project}.json).`);
    continue;
  }
  const labels = new Map();
  for (const entry of read(path)) {
    if (!LABELS.includes(entry.label)) problems.push(`${project}: ${entry.id} has the label ${JSON.stringify(entry.label)}.`);
    else if (!entry.reason) problems.push(`${project}: ${entry.id} has no reason.`);
    else labels.set(entry.id, entry.label);
  }
  for (const item of items) {
    if (!labels.has(item.id)) problems.push(`${project}: ${item.id} isn't labeled.`);
    else rows.push({ project, item, drawn: hidden[item.id], label: labels.get(item.id) });
  }
  for (const id of labels.keys()) if (!items.some((item) => item.id === id)) problems.push(`${project}: ${id} isn't in the sample.`);
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(2);
}

// What a newer build says of each judged finding: error, warning, aside (set aside as maybe) or gone.
let now = null;
if (recount) {
  now = new Map();
  const where = (project, file) => {
    const prefix = `${round}/${project}/`;
    if (file.startsWith(prefix)) return file.slice(prefix.length);
    const i = file.indexOf(`/${project}/`);
    return i >= 0 ? file.slice(i + project.length + 2) : file;
  };
  for (const project of Object.keys(input)) {
    const path = join(recount, `${project}.json`);
    if (!existsSync(path)) continue; // A project the newer build writes no config for has nothing reported.
    const text = readFileSync(path, 'utf8');
    for (const f of text.trim() ? JSON.parse(text).findings : []) {
      now.set(`${project}|${where(project, f.file)}|${f.line}|${f.rule}|${f.value ?? f.property}`, f.maybe ? 'aside' : f.severity);
    }
  }
}
const keyOf = ({ project, item, drawn }) => `${project}|${item.file.slice(project.length + 1)}|${item.line}|${drawn.rule}|${item.value ?? item.property}`;

const tally = (severityOf) => {
  const byKind = {};
  const byRule = {};
  const severities = { error: [0, 0], warning: [0, 0] };
  const labels = { error: {}, warning: {} };
  for (const row of rows) {
    const severity = severityOf(row);
    if (!(severity in severities) || row.label === 'unclear') continue;
    labels[severity][row.label] = (labels[severity][row.label] ?? 0) + 1;
    const right = RIGHT.has(row.label) ? 1 : 0;
    severities[severity][0] += right;
    severities[severity][1]++;
    const rule = (byRule[`${severity} ${row.drawn.rule}`] ??= [0, 0]);
    rule[0] += right;
    rule[1]++;
    if (severity === 'error') {
      const kind = (byKind[KIND[row.drawn.rule] ?? 'other'] ??= [0, 0]);
      kind[0] += right;
      kind[1]++;
    }
  }
  const show = (entries) => Object.fromEntries(Object.entries(entries).sort().map(([k, v]) => [k, fraction(v)]));
  return { errors: fraction(severities.error), errorsByKind: show(byKind), warnings: fraction(severities.warning), byRule: show(byRule), labels, counts: severities };
};

const drawn = tally((row) => row.drawn.severity);
const result = { round, drawn };
console.log(`Round ${round}`);
console.log(`  Errors right ${drawn.errors}  ${Object.entries(drawn.errorsByKind).map(([k, v]) => `${k} ${v}`).join(', ')}`);
console.log(`  Warnings right ${drawn.warnings}`);
for (const [rule, v] of Object.entries(drawn.byRule)) console.log(`    ${rule.padEnd(30)} ${v}`);
for (const s of ['error', 'warning']) console.log(`  ${s} labels ${JSON.stringify(drawn.labels[s])}`);

if (now) {
  const state = (row) => now.get(keyOf(row)) ?? 'gone';
  const after = tally(state);
  const changed = rows.filter((row) => state(row) !== row.drawn.severity).map((row) => ({ id: row.item.id, rule: row.drawn.rule, label: row.label, was: row.drawn.severity, now: state(row) }));
  const lost = changed.filter((c) => c.was === 'error' && c.now !== 'error' && RIGHT.has(c.label));
  result.recount = { from: recount, after, changed, lost };
  console.log(`Re-count with ${recount}`);
  console.log(`  Errors right ${drawn.errors} -> ${after.errors}  ${Object.entries(after.errorsByKind).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  console.log(`  Warnings right ${drawn.warnings} -> ${after.warnings}`);
  for (const c of changed) console.log(`    ${c.id} ${c.rule} ${c.was} -> ${c.now} (${c.label})`);
  for (const c of lost) worse.push(`Re-count lost an error judged right: ${c.id} (${c.rule}, ${c.label}) is now ${c.now}.`);
  // A re-count that also finds new errors has findings no reader has judged: say how many.
  const judged = new Set(rows.map(keyOf));
  const fresh = [...now].filter(([k, s]) => s === 'error' && !judged.has(k)).length;
  result.recount.unjudgedErrors = fresh;
  console.log(`  Errors in all under the newer build that no reader judged: ${fresh}`);
}

// The key and the kit, on the build as it is. Their own scripts compare with what they have recorded.
const run = (script) => {
  try {
    return { out: execFileSync(process.execPath, [script], { cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }), code: 0 };
  } catch (error) {
    return { out: `${error.stdout ?? ''}${error.stderr ?? ''}`, code: error.status ?? 1 };
  }
};
const key = run('accuracy/score.mjs');
const keyShare = key.out.match(/every error\s*│[^\n]*'(\d+% of \d+)'/)?.[1] ?? 'unreadable';
const keyWorse = key.out.split('\n').filter((line) => line.startsWith('Worse:'));
const keyFound = key.out.match(/Of (\d+) known to be right, (\d+) are reported/);
result.key = { errors: keyShare, rightReported: keyFound ? `${keyFound[2]} of ${keyFound[1]}` : 'unreadable', worse: keyWorse };
console.log(`Key: errors right ${keyShare}; ${result.key.rightReported} known right are reported.`);
if (keyWorse.length || keyShare === 'unreadable' || (key.code && !/changed for the better/.test(key.out))) worse.push(`The key got worse:\n${keyWorse.join('\n') || key.out.slice(-800)}`);

const kit = run('examples/kit/score.mjs');
const kitCaught = kit.out.match(/Caught (\d+) of (\d+), with (\d+) false alarms\. The components on the system have (\d+) findings/);
const kitWorse = kit.out.split('\n').filter((line) => line.startsWith('Worse:'));
result.kit = kitCaught ? { caught: `${kitCaught[1]} of ${kitCaught[2]}`, falseAlarms: Number(kitCaught[3]), onSystem: Number(kitCaught[4]), worse: kitWorse } : { caught: 'unreadable', worse: kitWorse };
console.log(`Kit: caught ${result.kit.caught}, ${result.kit.falseAlarms ?? '?'} false alarms, ${result.kit.onSystem ?? '?'} findings on the clean components.`);
if (kitWorse.length || !kitCaught || Number(kitCaught[4]) > 0) worse.push(`The kit got worse:\n${kitWorse.join('\n') || kit.out.slice(-800)}`);

result.worse = worse;
writeFileSync(join(round, now ? 'score-recount.json' : 'score.json'), `${JSON.stringify(result, null, 1)}\n`);
if (worse.length) {
  console.log(`\nWORSE:\n${worse.join('\n')}`);
  process.exit(1);
}
console.log('\nNothing got worse.');
