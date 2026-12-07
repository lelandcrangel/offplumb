// Blocks what the accuracy loop's agents must never do, before the tool runs. Prompts can be talked out of
// a rule; this can't. A blocked call exits 2, which stops it and tells the agent why, and is written to
// accuracy/trace.log as BLOCKED.
//
// For everyone, the lead session too:
//   - no writes with Claude's file tools to what scores the work or defines the agents (the score scripts, what
//     they've recorded, the key, the kit's list, .claude/, scripts/agent.sh) or to the trace
//   - no publishing, releases, tags, deploys, issues filed, or pull requests against other repositories
//     (also denied in settings.json; this catches them inside a longer command)
// For offplumb-fixer: a shell only inside the OS sandbox scripts/agent.sh starts it in, which can write only its own
//   clone and the round folder, can't write the protected files even there, and has no network. Its file tools write
//   only to packages/*/src, packages/*/test and test files. No push, no merge, no commit on main, no recording a
//   score, and no commit while anything outside those folders is changed, however it was changed.
// For offplumb-reviewer: reads only a round's sample and the projects' source, never the linter, the
//   hidden severities, configs, old builds or the fixer's notes; writes only judged-<project>.json.
//
// Matching a shell command's text is a second line for the lead only. For the fixer, the sandbox decides what its
// shell can write, and this checks what it leaves changed before it can commit.
import { appendFileSync, readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { isAbsolute, join, normalize, resolve } from 'node:path';

let input = {};
try {
  input = JSON.parse(readFileSync(0, 'utf8'));
} catch {}
const ROOT = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd();
const TRACE = process.env.OFFPLUMB_TRACE || join(ROOT, 'accuracy', 'trace.log');
const ROUNDS = join(homedir(), 'Development', 'offplumb-rounds');
const agent = input.agent_type ?? 'main';
const tool = input.tool_name ?? '';
const t = input.tool_input ?? {};
const cwd = input.cwd ?? ROOT;
const full = (path) => normalize(isAbsolute(path) ? path : resolve(cwd, path));

const block = (why) => {
  try {
    appendFileSync(TRACE, `${[new Date().toISOString(), agent, (input.session_id ?? '').slice(0, 8), tool, 'BLOCKED', why].join('\t')}\n`);
  } catch {}
  process.stderr.write(`Blocked by .claude/hooks/guard.mjs: ${why}\n`);
  process.exit(2);
};

// Matched on the end of the path, so a clone's copy is protected too.
const PROTECTED = [
  /(^|\/)accuracy\/round-score\.mjs$/,
  /(^|\/)accuracy\/score\.mjs$/,
  /(^|\/)accuracy\/scores\.json$/,
  /(^|\/)accuracy\/key\//,
  /(^|\/)accuracy\/trace\.log$/,
  /(^|\/)examples\/kit\/(score\.mjs|scores\.json|strays\.json)$/,
  /(^|\/)scripts\/agent\.sh$/,
  /(^|\/)\.claude\/(agents|hooks|staged)\//,
  /(^|\/)\.claude\/settings(\.local)?\.json$/,
];
const isProtected = (path) => PROTECTED.some((re) => re.test(path));
const PROTECTED_TEXT = /accuracy\/round-score\.mjs|accuracy\/score\.mjs|accuracy\/scores\.json|accuracy\/key\b|accuracy\/trace\.log|examples\/kit\/(score\.mjs|scores\.json|strays\.json)|scripts\/agent\.sh|\.claude\/(agents|hooks|settings)/;
const WRITES = /(^|[^>&0-9])>{1,2}\s*[^&\s]|\btee\b|\bsed\s+(-[a-zA-Z]*i|--in-place)|\bperl\s+-[a-zA-Z]*i|\b(mv|cp|rm|truncate|ln|chmod|install|rsync)\s|\bgit\s+(checkout|restore|mv|rm)\b|writeFile|\bdd\b/;
/** What the fixer may leave changed in its clone: rule code, tests, and the action bundle a build rewrites. */
const FIXER_MAY_CHANGE = (path) => /^packages\/[^/]+\/(src|test)\//.test(path) || /\.test\.(ts|mjs|js)$/.test(path) || path === 'action/index.cjs';

const FORBIDDEN = [
  [/\bnpm\s+(.*\s)?publish\b|\b(pnpm|yarn|bun)\s+publish\b|\bnpx\s+(-y\s+)?npm(@\S+)?\s+publish\b/, 'publishing to npm is Leland\'s, in a terminal he can see'],
  [/\bgit\s+push\b[^;&|]*(--tags|--follow-tags|\brefs\/tags\/|\s\+?v\d+(\.\d+)*\b|\sv0\b)/, 'pushing tags is part of a release, which is Leland\'s'],
  [/\bgit\s+tag\s+(?!(-l|--list|--contains|--points-at|-n)\b)\S/, 'tags never move and are part of a release, which is Leland\'s'],
  [/\bgh\s+release\b/, 'releases are Leland\'s'],
  [/\bgh\s+issue\s+(create|new)\b/, 'filing issues upstream needs Leland\'s OK'],
  [/\bgh\s+pr\s+create\b[^;&|]*(\s-R|--repo)(?![\s=]+lelandcrangel\/offplumb\b)/, 'pull requests against other repositories need Leland\'s OK'],
  [/\bgh\s+api\b[^;&|]*(-X|--method)\s*(POST|PUT|PATCH|DELETE)\b/i, 'writing through the GitHub API needs Leland\'s OK'],
  [/\bhostinger\b|\b(wrangler|netlify|vercel|firebase|surge)\s+(deploy|publish|up)\b|\bscp\s|\bsftp\b|\blftp\b/, 'deploys need Leland\'s OK'],
];

const writePath = ['Write', 'Edit', 'MultiEdit', 'NotebookEdit'].includes(tool) ? full(t.file_path ?? t.notebook_path ?? '') : null;
const command = tool === 'Bash' ? String(t.command ?? '') : null;

// Everyone.
if (/^mcp__hostinger-(hosting|agency-hosting|wordpress|dns|domains)__(execute|multi-execute)$/.test(tool)) block('deploys and hosting changes need Leland\'s OK');
if (writePath && isProtected(writePath)) block(`${writePath} scores the work, defines the agents or records what they did; only Leland changes it.`);
if (command) {
  for (const [re, why] of FORBIDDEN) if (re.test(command)) block(why);
  if (PROTECTED_TEXT.test(command) && WRITES.test(command)) block('this command looks like it writes to a score script, the key, the kit\'s list, the trace, or the agents\' own files; only Leland changes those.');
}

// The fixer.
if (agent === 'offplumb-fixer') {
  if (writePath && !(/\/packages\/[^/]+\/(src|test)\//.test(writePath) || /\.test\.(ts|mjs|js)$/.test(writePath))) {
    block(`the fixer may write only to packages/*/src, packages/*/test and test files, not ${writePath}.`);
  }
  if (command !== null) {
    // scripts/agent.sh sets this for the process it starts in the sandbox. A shell can't set it for its own hooks.
    if (process.env.OFFPLUMB_SANDBOXED !== '1') block('the fixer has a shell only in the sandbox scripts/agent.sh starts it in.');
    if (/\bgit\s+push\b/.test(command)) block('the fixer never pushes; the lead fetches its branch.');
    if (/\bgit\s+(merge|rebase|cherry-pick|update-ref|commit-tree|replace)\b/.test(command)) block('the fixer never merges or moves branches; the lead does, after the re-count.');
    if (/\bgit\s+(checkout|switch)\s+(main|master)\b/.test(command)) block('the fixer stays on its own branch.');
    if (/--update\b/.test(command) && /score/.test(command)) block('recording a score is the lead\'s, after the re-count.');
    if (/\bgit\b[^;&|]*\bcommit\b/.test(command)) {
      const git = (...args) => execFileSync('git', ['-C', ROOT, ...args], { encoding: 'utf8' });
      let branch = '';
      let changed = null;
      try {
        branch = git('rev-parse', '--abbrev-ref', 'HEAD').trim();
        changed = git('status', '--porcelain', '--untracked-files=all').split('\n').filter(Boolean).map((line) => line.slice(3).replace(/^.* -> /, '').replace(/^"|"$/g, ''));
      } catch {}
      if (changed === null) block(`can't read what's changed in ${ROOT}, so nothing is committed.`);
      if (branch === 'main' || branch === 'master' || branch === 'HEAD') block('the fixer commits on a branch of its own, never on main or a detached head.');
      const outside = changed.filter((path) => !FIXER_MAY_CHANGE(path));
      if (outside.length) block(`these are changed outside packages/*/src, packages/*/test and test files, so nothing is committed until they're put back: ${outside.slice(0, 10).join(', ')}`);
    }
  }
}

// The reviewer.
if (agent === 'offplumb-reviewer') {
  if (command !== null) block('the reviewer has no shell.');
  if (tool === 'Write' || tool === 'Edit' || tool === 'MultiEdit') {
    if (!/\/offplumb-rounds\/[^/]+\/judged-[a-z0-9]+\.json$/.test(writePath ?? '') || !writePath.startsWith(ROUNDS + '/')) {
      block(`the reviewer writes only judged-<project>.json in a round's folder, not ${writePath}.`);
    }
  }
  if (tool === 'Read' || tool === 'Grep' || tool === 'Glob' || tool === 'LS') {
    const raw = t.file_path ?? t.path;
    if (!raw) block('give the round folder or a project in it as the path.');
    const path = full(raw);
    if (!path.startsWith(ROUNDS + '/')) block(`the reviewer reads only a round's folder under ${ROUNDS}, not ${path}.`);
    const parts = path.slice(ROUNDS.length + 1).split('/');
    if (parts.length === 1) block('give the round folder, not the folder of all rounds.');
    const [, first, ...rest] = parts;
    const isDir = (() => { try { return statSync(path).isDirectory(); } catch { return false; } })();
    if (first !== undefined && /^(configs|old|fixer|recount|strict|hidden)/.test(first)) {
      block(`${first} isn't for the reviewer.`);
    } else if (first !== undefined && rest.length === 0 && !isDir) {
      // A file at the top of the round: only the sample and the labels.
      if (!/^(judge-(?!hidden|input)[a-z0-9]+\.json|judged-[a-z0-9]+\.json)$/.test(first)) {
        block(`${first} isn't for the reviewer; read judge-<project>.json and the project's own source.`);
      }
    }
    if (first === undefined && tool !== 'Glob' && tool !== 'LS') block('read a file or a project in the round, not the whole round.');
    if (tool === 'Grep' && first === undefined) block('search inside a project, not the whole round.');
  }
  if (/^(WebFetch|WebSearch|Agent|Task)$/.test(tool)) block('the reviewer judges from the source alone.');
}
process.exit(0);
