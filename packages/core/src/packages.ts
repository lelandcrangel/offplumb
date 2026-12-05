import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';

/** Files a package can declare a custom property in, or set one from. */
const READ = new Set(['.css', '.scss', '.js', '.mjs', '.cjs', '.jsx', '.astro', '.vue', '.svelte']);
/** Bigger than this is a bundle of something else, like a language's grammar. */
const MAX_SIZE = 4 * 1024 * 1024;
/** Changes when the search finds more than it did, so what an earlier one saved is set aside. */
const SEARCH = 2;
const SKIPPED = new Set(['node_modules', '.cache', '.bin', 'test', 'tests', '__tests__']);

interface Manifest {
  version?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
}

function manifest(dir: string): Manifest | undefined {
  try {
    return JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as Manifest;
  } catch {
    return undefined;
  }
}

/** Where `name` is installed for a package in `from`, as Node would find it. */
function installed(name: string, from: string): string | undefined {
  for (let dir = from; ; dir = dirname(dir)) {
    const path = join(dir, 'node_modules', name);
    if (existsSync(join(path, 'package.json'))) {
      try {
        return realpathSync(path);
      } catch {
        return undefined;
      }
    }
    if (dirname(dir) === dir) return undefined;
  }
}

export interface Installed {
  /** The folder of the project's own `package.json`. */
  project?: string;
  /** Every package the project depends on, directly or not, that's installed. */
  dirs: string[];
  /** Which versions those are, to tell when the install has changed. */
  key: string;
}

/** The project's packages, and every package they depend on in turn, as far as they're installed. */
export function dependenciesOf(root: string): Installed {
  let project = resolve(root);
  while (!existsSync(join(project, 'package.json'))) {
    if (dirname(project) === project) return { dirs: [], key: '' };
    project = dirname(project);
  }
  const found = new Map<string, string>();
  const queue: [string, string][] = [];
  const add = (from: string, deps: Manifest | undefined, all: boolean) => {
    const names = { ...deps?.dependencies, ...deps?.peerDependencies, ...deps?.optionalDependencies, ...(all ? deps?.devDependencies : {}) };
    for (const name of Object.keys(names)) queue.push([name, from]);
  };
  add(project, manifest(project), true);
  while (queue.length) {
    const [name, from] = queue.pop()!;
    const dir = installed(name, from);
    if (!dir || found.has(dir)) continue;
    const own = manifest(dir);
    found.set(dir, own?.version ?? '');
    add(dir, own, false);
  }
  const dirs = [...found.keys()].sort();
  // With how they're searched, so what an older search didn't find is looked for again.
  const key = createHash('sha1').update([`search ${SEARCH}`, ...dirs.map((dir) => `${dir}@${found.get(dir)}`)].join('\n')).digest('hex');
  return { project, dirs, key };
}

/** What earlier runs found, so a big install is read once: name → whether a package sets it. */
const remembered = new Map<string, Map<string, boolean>>();

function cacheFile(project: string) {
  return join(project, 'node_modules', '.cache', 'offplumb', 'packages.json');
}

function recall(project: string, key: string): Map<string, boolean> {
  const inMemory = remembered.get(key);
  if (inMemory) return inMemory;
  const known = new Map<string, boolean>();
  try {
    const saved = JSON.parse(readFileSync(cacheFile(project), 'utf8')) as { key: string; names: Record<string, boolean> };
    if (saved.key === key) for (const [name, set] of Object.entries(saved.names)) known.set(name, set);
  } catch {
    // Nothing saved yet, or it can't be read: then it's all read again.
  }
  remembered.set(key, known);
  return known;
}

function save(project: string, key: string, known: Map<string, boolean>) {
  try {
    if (!existsSync(join(project, 'node_modules'))) return;
    mkdirSync(dirname(cacheFile(project)), { recursive: true });
    writeFileSync(cacheFile(project), JSON.stringify({ key, names: Object.fromEntries(known) }));
  } catch {
    // A read-only install is read again next time.
  }
}

/** True where the text sets the name: `--name: value` in a stylesheet or style object, or `'--name'` handed to `setProperty`. */
function sets(text: string, name: string): boolean {
  for (let at = text.indexOf(name); at !== -1; at = text.indexOf(name, at + 1)) {
    const before = text[at - 1] ?? '';
    const after = text.slice(at + name.length, at + name.length + 8);
    if (/[\w-]/.test(before) || /^[\w-]/.test(after)) continue;
    if (/^['"`]?\s*:/.test(after) || (/['"`]/.test(before) && /^['"`]/.test(after))) return true;
  }
  return false;
}

/** The custom properties an Astro component's `define:vars` sets: `{{ depth, 'icon-size': size }}`. */
export function passedIn(text: string): string[] {
  const names: string[] = [];
  for (const [, inside] of text.matchAll(/define:vars=\{\{([^}]*)\}\}/g)) {
    for (const part of inside!.split(',')) {
      const key = part.split(':')[0]!.trim().replace(/^['"`]|['"`]$/g, '');
      if (/^[\w-]+$/.test(key)) names.push(`--${key}`);
    }
  }
  return names;
}

/**
 * Which of these custom properties a package the project depends on declares or sets.
 *
 * A component library sets its own on its elements as it runs (Radix's `--radix-toast-swipe-move-x`, Mantine's
 * `--table-vertical-spacing`), and a site's framework declares more in stylesheets it loads itself (DocSearch's
 * `--docsearch-text-color`). On projects it hadn't seen, names like these were most of what was reported as
 * declared nowhere and wasn't (accuracy/README.md). Reading one with `var()` doesn't count.
 */
export function setByPackages(root: string, wanted: Iterable<string>, styles: string[] = []): Set<string> {
  const left = new Set(wanted);
  const found = new Set<string>();
  // Each app's own packages: in a project of several, or one with no package.json at the top, they're in the app's.
  for (const project of projectsOf([root, ...styles.map((path) => resolve(root, path))])) {
    for (const name of search(project, left)) {
      found.add(name);
      left.delete(name);
    }
  }
  return found;
}

/** The folders of the package.json nearest each path, once each. */
function projectsOf(paths: string[]): string[] {
  const projects = new Set<string>();
  for (const path of paths) {
    for (let dir = resolve(path); ; dir = dirname(dir)) {
      if (existsSync(join(dir, 'package.json'))) {
        projects.add(dir);
        break;
      }
      if (dirname(dir) === dir) break;
    }
  }
  return [...projects];
}

/**
 * Which of these class names a package the project depends on has as a word of its own: the classes a library puts
 * on elements as it runs, like a router's `active` on the current link, which a project's own code never names.
 */
export function classesInPackages(root: string, classes: Iterable<string>): Set<string> {
  const found = search(root, new Set([...classes].map((name) => `.${name}`)));
  return new Set([...found].map((key) => key.slice(1)));
}

/** True where the text has the name as a word of its own, not inside a longer one. */
function hasWord(text: string, name: string): boolean {
  for (let at = text.indexOf(name); at !== -1; at = text.indexOf(name, at + 1)) {
    if (!/[\w-]/.test(text[at - 1] ?? '') && !/[\w-]/.test(text[at + name.length] ?? '')) return true;
  }
  return false;
}

/** The starts a script could put a class together from: `card-` and `card-title-` of `card-title-tall`. */
function startsOf(name: string): string[] {
  const starts: string[] = [];
  for (let at = 1; at < name.length; at++) if (name[at] === '-' || name[at] === '_') starts.push(name.slice(0, at + 1));
  return starts;
}

/** True where the text puts a name together from this start: `start${...}` or `'start' + ...`. */
function builds(text: string, start: string): boolean {
  for (let at = text.indexOf(start); at !== -1; at = text.indexOf(start, at + 1)) {
    if (/[\w-]/.test(text[at - 1] ?? '')) continue;
    const after = text.slice(at + start.length, at + start.length + 4);
    if (after.startsWith('${') || /^['"]\s*\+/.test(after)) return true;
  }
  return false;
}

/** Searches the installed packages once for every name not already known: `--name` for one set, `.name` for a class. */
function search(root: string, names: Set<string>): Set<string> {
  const found = new Set<string>();
  if (names.size === 0) return found;
  const { project, dirs, key } = dependenciesOf(root);
  if (!project || dirs.length === 0) return found;
  const known = recall(project, key);
  const left = new Set([...names].filter((name) => !known.has(name)));
  const searched = [...left];

  const readFile = (path: string) => {
    let bytes: Buffer;
    try {
      if (statSync(path).size > MAX_SIZE) return;
      bytes = readFileSync(path);
    } catch {
      return;
    }
    let text: string | undefined;
    // Astro hands a component's `define:vars={{ depth }}` to its styles as `--depth`.
    if (path.endsWith('.astro') && bytes.includes('define:vars')) {
      text = bytes.toString('utf8');
      for (const name of passedIn(text)) left.delete(name);
    }
    for (const name of left) {
      if (name.startsWith('.')) {
        // A class counts where the package names it, or puts it together from a start, as in `level-${level}`.
        const word = name.slice(1);
        const starts = startsOf(word).filter((start) => bytes.includes(start));
        if (!starts.length && !bytes.includes(word)) continue;
        text ??= bytes.toString('utf8');
        if (hasWord(text, word) || starts.some((start) => builds(text!, start))) left.delete(name);
        continue;
      }
      // Or puts it together from a start and a key of its own: `--kit-${key}` over `{ 'control-border': … }`.
      const starts = startsOf(name).filter((start) => start.length > 3 && bytes.includes(start));
      if (!starts.length && !bytes.includes(name)) continue;
      text ??= bytes.toString('utf8');
      if (sets(text, name) || starts.some((start) => builds(text!, start) && hasWord(text!, name.slice(start.length)))) left.delete(name);
    }
  };

  /** A package's own files. Those it depends on are packages of their own. */
  const walk = (dir: string) => {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (left.size === 0) return;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIPPED.has(entry.name)) walk(path);
      } else if (entry.isFile() && READ.has(extname(entry.name)) && !/\.(?:d\.ts|map)$/.test(entry.name)) {
        readFile(path);
      }
    }
  };

  if (left.size) {
    for (const dir of dirs) {
      if (left.size === 0) break;
      walk(dir);
    }
    for (const name of searched) known.set(name, !left.has(name));
    save(project, key, known);
  }
  for (const name of names) if (known.get(name)) found.add(name);
  return found;
}
