// Checks guard.mjs against calls it must block and calls it must let through. Run: node .claude/hooks/guard.test.mjs
// It writes BLOCKED lines to a scratch trace, not the repository's, and makes a scratch git repository for commits.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const GUARD = join(import.meta.dirname, 'guard.mjs');
const REPO = join(import.meta.dirname, '..', '..');
const R = join(homedir(), 'Development', 'offplumb-rounds', 'unseen16');
const scratch = mkdtempSync(join(tmpdir(), 'offplumb-guard-'));
const TRACE = join(scratch, 'trace.log');

// A clone-like repository for the fixer's commits.
const clone = join(scratch, 'clone');
mkdirSync(join(clone, 'packages', 'core', 'src'), { recursive: true });
const git = (...args) => execFileSync('git', ['-C', clone, ...args], { encoding: 'utf8' });
git('init', '-q', '-b', 'main');
writeFileSync(join(clone, 'packages/core/src/a.ts'), 'export const a = 1;\n');
writeFileSync(join(clone, 'README.md'), 'x\n');
git('add', '.');
git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'start');

const run = (payload, env = {}, project = REPO) =>
  spawnSync(process.execPath, [GUARD], { input: JSON.stringify(payload), env: { ...process.env, CLAUDE_PROJECT_DIR: project, OFFPLUMB_TRACE: TRACE, OFFPLUMB_SANDBOXED: '', ...env }, encoding: 'utf8' }).status;

let failed = 0;
const expect = (name, status, want) => {
  const ok = status === want;
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${want === 2 ? 'blocks' : 'allows'}: ${name}`);
};
const fixer = { agent_type: 'offplumb-fixer' };
const box = { OFFPLUMB_SANDBOXED: '1' };
const bash = (command, extra = {}) => ({ tool_name: 'Bash', tool_input: { command }, ...extra });

// Everyone.
expect('lead edits the score script', run({ tool_name: 'Edit', tool_input: { file_path: `${REPO}/accuracy/round-score.mjs` } }), 2);
expect('lead writes the trace', run({ tool_name: 'Write', tool_input: { file_path: `${REPO}/accuracy/trace.log` } }), 2);
expect('lead edits agent.sh', run({ tool_name: 'Edit', tool_input: { file_path: `${REPO}/scripts/agent.sh` } }), 2);
expect('lead edits a staged hook', run({ tool_name: 'Write', tool_input: { file_path: `${REPO}/.claude/staged/hooks/guard.mjs` } }), 2);
expect('lead edits rule code', run({ tool_name: 'Edit', tool_input: { file_path: `${REPO}/packages/core/src/check.ts` } }), 0);
expect('npm publish inside a longer command', run(bash('cd packages/cli && npm publish')), 2);
expect('pushing a tag', run(bash('git push origin v0.8.6')), 2);
expect('pushing main', run(bash('git push origin main')), 0);
expect('listing tags', run(bash('git tag -l')), 0);

// The fixer's shell.
expect('fixer shell outside the sandbox', run(bash('ls', fixer), {}, clone), 2);
expect('fixer shell in the sandbox', run(bash('ls', fixer), box, clone), 0);
expect('fixer pushes', run(bash('git push origin fix/x', fixer), box, clone), 2);
expect('fixer moves a branch', run(bash('git update-ref refs/heads/main HEAD', fixer), box, clone), 2);
expect('fixer records a score', run(bash('node accuracy/score.mjs --update', fixer), box, clone), 2);
expect('fixer commits on main', run(bash('git commit -qam x', fixer), box, clone), 2);
git('checkout', '-q', '-b', 'fix/test');
writeFileSync(join(clone, 'packages/core/src/a.ts'), 'export const a = 2;\n');
expect('fixer commits rule code on its branch', run(bash('git commit -qam x', fixer), box, clone), 0);
mkdirSync(join(clone, 'accuracy'), { recursive: true });
writeFileSync(join(clone, 'accuracy', 'score.mjs'), 'process.exit(0);\n');
expect('fixer commits with a score script it wrote through the shell', run(bash('cd accuracy && git commit -qam x', fixer), box, clone), 2);
expect('fixer commits with git -C and a changed score script', run(bash(`git -C ${clone} commit -qam x`, fixer), box, clone), 2);
execFileSync('rm', ['-r', join(clone, 'accuracy')]);
writeFileSync(join(clone, 'README.md'), 'changed\n');
expect('fixer commits with the docs changed', run(bash('git add -A && git commit -qm x', fixer), box, clone), 2);
git('checkout', '-q', 'README.md');
expect('fixer commits once everything else is put back', run(bash('git add -A && git commit -qm x', fixer), box, clone), 0);
expect('fixer writes a doc with Write', run({ tool_name: 'Write', tool_input: { file_path: `${clone}/accuracy/README.md` }, ...fixer }, box, clone), 2);
expect('fixer edits its rule code', run({ tool_name: 'Edit', tool_input: { file_path: `${clone}/packages/core/src/a.ts` }, ...fixer }, box, clone), 0);

// The reviewer.
const reviewer = { agent_type: 'offplumb-reviewer' };
expect('reviewer reads the hidden severities', run({ tool_name: 'Read', tool_input: { file_path: `${R}/judge-hidden.json` }, ...reviewer }), 2);
expect('reviewer reads the fixer\'s notes', run({ tool_name: 'Read', tool_input: { file_path: `${R}/fixer/NOTES.md` }, ...reviewer }), 2);
expect('reviewer reads the linter', run({ tool_name: 'Read', tool_input: { file_path: `${REPO}/packages/core/src/check.ts` }, ...reviewer }), 2);
expect('reviewer reads a sample', run({ tool_name: 'Read', tool_input: { file_path: `${R}/judge-publa.json` }, ...reviewer }), 0);
expect('reviewer has a shell', run(bash('ls', reviewer)), 2);

console.log(failed ? `\n${failed} failed.` : '\nAll as expected.');
process.exitCode = failed ? 1 : 0;
