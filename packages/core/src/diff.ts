import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { basename, dirname, join, sep } from 'node:path';
import type { ThemeLayers } from './css-vars.js';
import { disk, type FileView } from './files.js';
import type { Finding, Report } from './types.js';

export interface Place {
  file: string;
  line: number;
  endLine: number;
}

interface FileChanges {
  /** Every line is new. */
  all: boolean;
  added: Set<number>;
  /** The last line before each place where lines were only taken out. */
  removedAfter: Set<number>;
}

const CUSTOM_PROPERTY = /(?<![\w-])(--[\w-]+)['"`]?\s*[:,]/g;

/** A line without the parts that don't change what it says. */
const plain = (line: string) => line.replace(/\s+/g, '').replace(/[,;]$/, '');

/**
 * True for a line that is only brackets. Adding a block after another, git may mark the
 * first one's closing bracket as the new line, since the two are alike.
 */
const isBrackets = (line: string) => /^[\s{}[\](),;]*$/.test(line);

/** Takes one of `item` out of a counted set. */
function take(counts: Map<string, number>, item: string): boolean {
  const left = counts.get(item) ?? 0;
  if (left === 0) return false;
  counts.set(item, left - 1);
  return true;
}

const count = (items: string[]) => {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1);
  return counts;
};

/** What a diff changed. */
export class Diff {
  private readonly files = new Map<string, FileChanges>();
  /** Custom properties with a line taken out, and not just moved, and the file it was in. */
  private readonly gone: { name: string; file: string }[] = [];
  /** What each changed file said before, or undefined if it wasn't there. */
  private readonly before = new Map<string, () => string | undefined>();

  constructor(
    readonly base: string,
    readonly root: string,
  ) {}

  /** Adds a file that is new as a whole. */
  addNewFile(path: string) {
    this.files.set(join(this.root, path), { all: true, added: new Set(), removedAfter: new Set() });
  }

  /** Reads `git diff -U0`. */
  addPatch(patch: string) {
    const removedLines: { file: string; text: string }[] = [];
    const addedLines: string[] = [];
    let file: string | undefined;
    let oldFile = '';
    let inHunk = false;
    let hunk: { start: number; removed: string[]; added: string[] } | undefined;

    const closeHunk = () => {
      if (!hunk) return;
      removedLines.push(...hunk.removed.map((text) => ({ file: oldFile, text })));
      if (file) {
        const changes = this.changes(file);
        // A line that only lost or gained a comma, or was reindented, says what it did before.
        const same = count(hunk.removed.map(plain));
        let changed = 0;
        hunk.added.forEach((text, index) => {
          const line = hunk!.start + index;
          if (take(same, plain(text)) || isBrackets(text)) return;
          changed++;
          changes.added.add(line);
          addedLines.push(text);
        });
        const lost = [...same].some(([text, left]) => left > 0 && !isBrackets(text));
        if (lost && changed === 0) {
          // With nothing added, the hunk's line is the one before what was taken out. Closing
          // brackets at its start belong to what's before it, for the same reason as above.
          const content = hunk.removed.findIndex((text) => !isBrackets(text));
          changes.removedAfter.add(hunk.start + content);
        }
      }
      hunk = undefined;
    };

    for (const line of patch.split('\n')) {
      if (line.startsWith('diff --git ')) {
        closeHunk();
        inHunk = false;
        file = undefined;
      } else if (!inHunk && line.startsWith('+++ ')) {
        const path = unquote(line.slice(4).replace(/\t$/, ''));
        file = path === '/dev/null' ? undefined : join(this.root, path.replace(/^b\//, ''));
      } else if (!inHunk && line.startsWith('--- ')) {
        const path = unquote(line.slice(4).replace(/\t$/, ''));
        oldFile = join(this.root, path.replace(/^a\//, ''));
      } else if (line.startsWith('@@ ')) {
        closeHunk();
        inHunk = true;
        const start = line.match(/\+(\d+)/);
        hunk = { start: Number(start?.[1] ?? 0), removed: [], added: [] };
      } else if (inHunk && line.startsWith('-')) hunk?.removed.push(line.slice(1));
      else if (inHunk && line.startsWith('+')) hunk?.added.push(line.slice(1));
    }
    closeHunk();

    const added = count(addedLines.map(plain));
    for (const { file: from, text } of removedLines) {
      if (take(added, plain(text))) continue;
      for (const [, name] of text.matchAll(CUSTOM_PROPERTY)) this.gone.push({ name: name!, file: from });
    }
  }

  /** Custom properties taken out of these files and directories. */
  removedFrom(paths: string[]): Set<string> {
    const places = paths.map(real);
    return new Set(
      this.gone
        .filter(({ file }) => places.some((place) => isIn(file, place)))
        .map(({ name }) => name),
    );
  }

  /** Notes what a file said before. */
  addBefore(path: string, text: () => string | undefined) {
    this.before.set(join(this.root, path), text);
  }

  /** The files as they were. */
  view(): FileView {
    const was = (path: string) => {
      const file = real(path);
      return this.before.has(file) ? { text: this.before.get(file)!() } : undefined;
    };
    return {
      exists: (path) => {
        const changed = was(path);
        return changed ? changed.text !== undefined : disk.exists(path);
      },
      read: (path) => was(path)?.text ?? disk.read(path),
      list: (path) => {
        const changed = was(path);
        if (changed) return changed.text === undefined ? undefined : [path];
        const here = disk.list(path) ?? [];
        const kept = here.filter((file) => {
          const before = was(file);
          return !before || before.text !== undefined;
        });
        const known = new Set(here.map(real));
        const gone = [...this.before.keys()].filter(
          (file) => file.startsWith(real(path) + sep) && !known.has(file) && was(file)!.text !== undefined,
        );
        const files = [...kept, ...gone];
        return files.length ? files : undefined;
      },
    };
  }

  /** True when the diff added or changed any of these lines, or took some from between them. */
  touches({ file, line, endLine }: Place): boolean {
    const changes = this.files.get(real(file));
    if (!changes) return false;
    if (changes.all) return true;
    for (let at = line; at <= endLine; at++) {
      if (changes.added.has(at)) return true;
      if (at < endLine && changes.removedAfter.has(at)) return true;
    }
    return false;
  }

  /** The files that changed and are still there, as full paths. */
  changed(): string[] {
    return [...this.before.keys()].filter((file) => disk.exists(file)).sort();
  }

  private changes(file: string): FileChanges {
    let changes = this.files.get(file);
    if (!changes) {
      changes = { all: false, added: new Set(), removedAfter: new Set() };
      this.files.set(file, changes);
    }
    return changes;
  }
}

/** Git quotes a path with unusual characters the way C does. */
function unquote(path: string): string {
  if (!path.startsWith('"')) return path;
  const bytes = path
    .slice(1, -1)
    .replace(/\\([0-7]{3})/g, (_, octal: string) => String.fromCharCode(parseInt(octal, 8)))
    .replace(/\\(["\\])/g, '$1')
    .replace(/\\t/g, '\t')
    .replace(/\\n/g, '\n');
  return Buffer.from(bytes, 'latin1').toString('utf8');
}

const isIn = (file: string, place: string) => file === place || file.startsWith(place.endsWith(sep) ? place : place + sep);

const resolved = new Map<string, string>();

/** The path git would give, whatever links led to it, for a file that may be gone. */
function real(path: string): string {
  let found = resolved.get(path);
  if (found === undefined) {
    try {
      // The native one, which also spells out Windows' short names, as git does.
      found = realpathSync.native(path);
    } catch {
      const parent = dirname(path);
      found = parent === path ? path : join(real(parent), basename(path));
    }
    resolved.set(path, found);
  }
  return found;
}

function git(directory: string, args: string[]): string {
  return execFileSync('git', ['-C', directory, '-c', 'core.quotePath=false', ...args], {
    encoding: 'utf8',
    maxBuffer: 1 << 30,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

/**
 * Reads what changed since `base` branched off: committed, staged, unstaged and new
 * files alike, so it says the same thing before a commit as after.
 */
export function readDiff(directory: string, base: string): Diff {
  let root: string;
  try {
    root = git(directory, ['rev-parse', '--show-toplevel']).trim();
  } catch {
    throw new Error(`--diff needs a git repository, and ${directory} isn't in one.`);
  }
  let from: string;
  try {
    git(root, ['rev-parse', '--verify', '--quiet', '--end-of-options', `${base}^{commit}`]);
  } catch {
    throw new Error(`--diff: ${base} isn't a commit or branch here. In CI, fetch it first.`);
  }
  try {
    from = git(root, ['merge-base', '--', base, 'HEAD']).trim();
  } catch {
    throw new Error(
      `--diff: ${base} and HEAD have no common commit here. In CI, a shallow clone causes this; ` +
        `fetch the whole history (fetch-depth: 0).`,
    );
  }

  const diff = new Diff(base, real(root));
  diff.addPatch(
    git(root, [
      'diff',
      '--unified=0',
      '--no-color',
      '--no-ext-diff',
      '--no-textconv',
      '--no-relative',
      '--find-renames',
      '--src-prefix=a/',
      '--dst-prefix=b/',
      from,
    ]),
  );
  const changes = git(root, ['diff', '--name-status', '--no-renames', '--no-relative', '-z', from]).split('\0');
  for (let index = 0; index + 1 < changes.length; index += 2) {
    const path = changes[index + 1]!;
    diff.addBefore(path, () => {
      if (changes[index] === 'A') return undefined;
      return git(root, ['cat-file', 'blob', `${from}:${path}`]);
    });
  }
  const untracked = git(root, ['ls-files', '--others', '--exclude-standard', '-z', '--full-name']);
  for (const path of untracked.split('\0')) {
    if (!path) continue;
    diff.addNewFile(path);
    diff.addBefore(path, () => undefined);
  }
  return diff;
}

/** The changed files that are among these files and directories, which is what a check covers. */
export function coveredBy(diff: Diff, sources: string[]): string[] {
  const places = sources.map(real);
  return diff.changed().filter((file) => places.some((place) => isIn(file, place)));
}

/** The files git ignores or that are outside its repository, so a diff never shows them. */
export function invisibleTo(diff: Diff, files: string[]): string[] {
  return files.filter((file) => {
    const path = real(file);
    if (!isIn(path, diff.root)) return true;
    try {
      git(diff.root, ['check-ignore', '--quiet', '--', path]);
      return true;
    } catch {
      return false;
    }
  });
}

/** The tokens as they were, and what's found with them. */
export interface Before {
  layers: ThemeLayers;
  findings: Finding[];
  /** Custom properties the diff took out of the styles. */
  removed: Set<string>;
}

/** The custom properties whose value differs in any theme. */
function changedNames(before: ThemeLayers, after: ThemeLayers): Set<string> {
  const changed = new Set<string>();
  for (const [theme, layer] of after) {
    const old = before.get(theme);
    for (const name of new Set([...layer.keys(), ...(old?.keys() ?? [])])) {
      if (layer.get(name)?.value !== old?.get(name)?.value) changed.add(name);
    }
  }
  return changed;
}

/** Findings about a value written in. A new token can give one a better option, but can't break it. */
const WRITTEN_IN = new Set(['off-scale', 'raw-color']);

/** A token's finding goes by its name, since its line can move. Styles are the same both times. */
const key = ({ rule, severity, property, value, file, line }: Finding) =>
  (value === undefined ? [rule, severity, property] : [property, value, file, line]).join('\0');

/**
 * Keeps only what the diff is responsible for.
 *
 * For a component's styles that is a finding on a line it touches. For a token or an
 * alias it's one whose value changed, so moving or reformatting it doesn't count. And
 * anywhere at all, it's a finding that isn't there when today's styles are checked
 * against the tokens as they were: taking out a token's dark value breaks aliases and
 * components in files the diff never opens. A value written in stays out of that: a
 * token that comes to match it is a better option, not a break.
 *
 * Without `before`, when the old tokens can't be read, lines are all there is to go by.
 */
export function onlyChanged(
  report: Report,
  diff: Diff,
  after: ThemeLayers,
  before: Before | undefined,
): Report {
  const changed = before ? changedNames(before.layers, after) : new Set<string>();
  const already = new Set(before?.findings.map(key));

  const findings = report.findings.flatMap((finding): Finding[] => {
    const isToken = finding.value === undefined;
    if (isToken && before ? changed.has(finding.property) : diff.touches(finding)) return [finding];
    if (!before || WRITTEN_IN.has(finding.rule) || already.has(key(finding))) return [];
    const rests = [
      ...finding.chain,
      ...finding.pairedWith,
      ...(finding.token ? [finding.token] : []),
      ...finding.suggestions,
    ];
    const because = [...new Set(rests)].filter((name) => changed.has(name) || before.removed.has(name));
    return [{ ...finding, because }];
  });
  return {
    ...report,
    findings,
    diff: {
      base: diff.base,
      elsewhere: report.findings.length - findings.length,
      untracked: [],
      files: [],
    },
  };
}
