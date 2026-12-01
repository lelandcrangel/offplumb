// Runs the docs' examples through the real command, and gives back what it said.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { LIGHT_DARK, RULES, SETUPS, SYSTEM } from './examples.mjs';

const command = resolve(import.meta.dirname, '../../packages/cli/dist/index.js');

function offplumb(cwd, args) {
  try {
    return { code: 0, out: execFileSync(process.execPath, [command, ...args], { cwd, encoding: 'utf8' }) };
  } catch (error) {
    if (error.status !== 1) throw new Error(`${error.stdout}${error.stderr}`);
    return { code: 1, out: error.stdout };
  }
}

function inProject(files, use) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'offplumb-docs-')));
  try {
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(dirname(join(root, name)), { recursive: true });
      writeFileSync(join(root, name), typeof text === 'string' ? text : JSON.stringify(text));
    }
    return use(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function findingsOf(rule, code) {
  const isTheme = rule.where === 'theme.css';
  const files = {
    'system.css': SYSTEM + (rule.system ?? ''),
    'theme.css': isTheme ? code : '',
    'src/other.css': rule.styles ?? '',
    ...(isTheme ? {} : { [`src/${rule.where}`]: code }),
    'offplumb.config.json': {
      css: ['system.css', 'theme.css'],
      themes: LIGHT_DARK,
      styles: ['src'],
      include: ['--badge-*', '--meter-*', '--panel*'],
    },
  };
  return inProject(files, (root) => JSON.parse(offplumb(root, ['check', '--strict', '--json']).out).findings);
}

/** What each rule said about its example. */
export function runRules() {
  const said = new Map();
  for (const rule of RULES) {
    const bad = findingsOf(rule, rule.bad);
    const own = bad.filter((finding) => finding.rule === rule.id);
    if (own.length === 0) throw new Error(`The ${rule.id} example isn't found. It says: ${JSON.stringify(bad, null, 1)}`);
    if (own.length !== bad.length) throw new Error(`The ${rule.id} example has more wrong with it: ${bad.map((finding) => finding.message)}`);
    const good = findingsOf(rule, rule.good);
    if (good.length) throw new Error(`The ${rule.id} fix isn't clean: ${good.map((finding) => finding.message)}`);
    said.set(rule.id, own);
  }
  return said;
}

/** Makes sure each way of keeping themes is read: the badge that's stuck has to be found, and nothing else. */
export function runSetups() {
  for (const [name, { config, files }] of Object.entries(SETUPS)) {
    inProject({ ...files, 'offplumb.config.json': config }, (root) => {
      const { findings } = JSON.parse(offplumb(root, ['check', '--json']).out);
      const list = findings.map(({ rule, property }) => `${rule} ${property}`);
      if (list.join() !== 'theme-static-color --badge-background') throw new Error(`The ${name} setup found: ${list.join(', ') || 'nothing'}`);
    });
  }
}

/** The tutorial's project, as it starts and after the steps. */
export function runStart() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'offplumb-docs-')));
  try {
    cpSync(join(import.meta.dirname, 'start'), root, { recursive: true });
    const first = offplumb(root, ['check']);
    if (first.code !== 1) throw new Error('The tutorial has nothing wrong with it.');
    const [one] = JSON.parse(offplumb(root, ['check', '--json']).out).findings;
    const json = JSON.stringify({ ...one, file: one.file.slice(root.length).replace(/^[\\/]/, '') }, null, 2);
    cpSync(join(import.meta.dirname, 'fixed'), root, { recursive: true });
    const then = offplumb(root, ['check']);
    if (then.code !== 0) throw new Error(`The tutorial isn't fixed: ${then.out}`);
    return { first: first.out.trim(), then: then.out.trim(), json };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
