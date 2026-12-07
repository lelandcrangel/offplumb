// Blocks what the accuracy loop's agents must never do, before the tool runs. Prompts can be talked out of
// a rule; this can't. A blocked call exits 2, which stops it and tells the agent why, and is written to
// accuracy/trace.log as BLOCKED.
//
// For everyone, the lead session too:
//   - no writes to what scores the work or defines the agents (the score scripts, what they've recorded,
//     the key, the kit's list, .claude/agents, .claude/hooks, .claude/settings.json)
//   - no publishing, releases, tags, deploys, issues filed, or pull requests against other repositories
//     (also denied in settings.json; this catches them inside a longer command)
// For offplumb-fixer: writes only to packages/*/src, packages/*/test and test files; no push, no merge,
//   no commit on main, no recording a score.
// For offplumb-reviewer: reads only a round's sample and the projects' source, never the linter, the
//   hidden severities, configs, old builds or the fixer's notes; writes only judged-<project>.json.
import { appendFileSync, readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { isAbsolute, join, normalize, resolve } from 'node:path';

let input = {};
try {
  input = JSON.parse(readFileSync(0, 'utf8'));
} catch {}
const ROOT = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd();
const ROUNDS = join(homedir(), 'Development', 'offplumb-rounds');
const agent = input.agent_type ?? 'main';
const tool = input.tool_name ?? '';
const t = input.tool_input ?? {};
const cwd = input.cwd ?? ROOT;
const full = (path) => normalize(isAbsolute(path) ? path : resolve(cwd, path));

const block = (why) => {
  try {
    appendFileSync(join(ROOT, 'accuracy', 'trace.log'), `${[new Date().toISOString(), agent, (input.session_id ?? '').slice(0, 8), tool, 'BLOCKED', why].join('\t')}\n`);
  } catch {}
  process.stderr.write(`Blocked by .claude/hooks/guard.mjs: ${why}\n`);
  process.exit(2);
};

// Matched on the end of the path, so a worktree's copy is protected too.
const PROTECTED = [
  /(^|\/)accuracy\/round-score\.mjs$/,
  /(^|\/)accuracy\/score\.mjs$/,
  /(^|\/)accuracy\/scores\.json$/,
  /(^|\/)accuracy\/key\//,
  /(^|\/)examples\/kit\/(score\.mjs|scores\.json|strays\.json)$/,
  /(^|\/)\.claude\/agents\//,
  /(^|\/)\.claude\/hooks\//,
  /(^|\/)\.claude\/settings(\.local)?\.json$/,
];
const isProtected = (path) => PROTECTED.some((re) => re.test(path));
const PROTECTED_TEXT = /accuracy\/round-score\.mjs|accuracy\/score\.mjs|accuracy\/scores\.json|accuracy\/key\b|examples\/kit\/(score\.mjs|scores\.json|strays\.json)|\.claude\/(agents|hooks|settings)/;
const WRITES = /(^|[^>&0-9])>{1,2}\s*[^&\s]|\btee\b|\bsed\s+(-[a-zA-Z]*i|--in-place)|\bperl\s+-[a-zA-Z]*i|\b(mv|cp|rm|truncate|ln|chmod|install|rsync)\s|\bgit\s+(checkout|restore|mv|rm)\b|writeFile|\bdd\b/;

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
if (writePath && isProtected(writePath)) block(`${writePath} scores the work or defines the agents; only Leland changes it.`);
if (command) {
  for (const [re, why] of FORBIDDEN) if (re.test(command)) block(why);
  if (PROTECTED_TEXT.test(command) && WRITES.test(command)) block('this command looks like it writes to a score script, the key, the kit\'s list, or the agents\' own files; only Leland changes those.');
}

// The fixer.
if (agent === 'offplumb-fixer') {
  if (writePath && !(/\/packages\/[^/]+\/(src|test)\//.test(writePath) || /\.test\.(ts|mjs|js)$/.test(writePath))) {
    block(`the fixer may write only to packages/*/src, packages/*/test and test files, not ${writePath}.`);
  }
  if (command) {
    if (/\bgit\s+push\b/.test(command)) block('the fixer never pushes; the lead reviews its branch.');
    if (/\bgit\s+(merge|rebase|cherry-pick)\b/.test(command)) block('the fixer never merges; the lead does, after the re-count.');
    if (/\bgit\s+(checkout|switch)\s+(main|master)\b/.test(command)) block('the fixer stays on its own branch.');
    if (/--update\b/.test(command) && /score/.test(command)) block('recording a score is the lead\'s, after the re-count.');
    if (/\bgit\s+commit\b/.test(command)) {
      const dir = command.match(/\bcd\s+("[^"]+"|'[^']+'|\S+)/)?.[1]?.replace(/^["']|["']$/g, '') ?? cwd;
      const gitDir = command.match(/\bgit\s+-C\s+("[^"]+"|\S+)/)?.[1]?.replace(/^"|"$/g, '') ?? dir;
      let branch = '';
      try {
        branch = execFileSync('git', ['-C', full(gitDir), 'rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim();
      } catch {}
      if (branch === 'main' || branch === 'master') block('the fixer commits on a branch of its own, never on main.');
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
