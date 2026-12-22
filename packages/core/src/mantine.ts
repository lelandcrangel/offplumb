import { dirname, resolve } from 'node:path';
import { parse } from 'jsonc-parser';

/**
 * Mantine themes written in JavaScript. A theme handed to Mantine adds colors and sizes that Mantine turns into custom
 * properties when the page runs: `colors: { ink: [...] }` becomes `--mantine-color-ink-0` to `-9`, and
 * `fontSizes: { sm: '0.9375rem' }` changes `--mantine-font-size-sm`. This reads a theme the way Mantine does and
 * writes the CSS it would set, so those names exist and their values are the theme's own.
 *
 * Only what can be read without running the code is read: literals, `rem()`, `colorsTuple()`, `virtualColor()`, and
 * names defined in the file or imported from the project's own. A value that can't be read still declares its name.
 */

/** Reads another of the project's files, or undefined when it isn't there. */
export type Reader = (path: string) => string | undefined;

type Value =
  | { at: number; kind: 'string'; value: string }
  | { at: number; kind: 'number'; value: number }
  | { at: number; kind: 'object'; entries: Map<string, Value> }
  | { at: number; kind: 'array'; items: Value[] }
  | { at: number; kind: 'virtual'; name?: string; light?: string; dark?: string }
  | { at: number; kind: 'function'; params: string[]; body: number; source: Source }
  | { at: number; kind: 'unknown' };

interface Source {
  file: string;
  /** The text with comments blanked, so offsets still match the file. */
  text: string;
  read: Reader;
  /** How many files deep the import that led here is. */
  depth: number;
}

type Scope = Map<string, Value>;

const unknown = (at: number): Value => ({ at, kind: 'unknown' });

/** Comments as spaces, keeping strings and every line break where they were. */
function withoutComments(text: string): string {
  let out = '';
  for (let index = 0; index < text.length; index++) {
    const char = text[index]!;
    if (char === '"' || char === "'" || char === '`') {
      const start = index;
      for (index++; index < text.length && text[index] !== char; index++) if (text[index] === '\\') index++;
      out += text.slice(start, index + 1);
    } else if (text.startsWith('//', index)) {
      const end = text.indexOf('\n', index);
      const stop = end === -1 ? text.length : end;
      out += ' '.repeat(stop - index);
      index = stop - 1;
    } else if (text.startsWith('/*', index)) {
      const end = text.indexOf('*/', index + 2);
      const stop = end === -1 ? text.length : end + 2;
      out += text.slice(index, stop).replace(/[^\n]/g, ' ');
      index = stop - 1;
    } else out += char;
  }
  return out;
}

const SPACE = /\s/;
const WORD = /[\w$]/;

const skipSpace = (text: string, index: number) => {
  while (index < text.length && SPACE.test(text[index]!)) index++;
  return index;
};

function readWord(text: string, index: number): string {
  let end = index;
  while (end < text.length && WORD.test(text[end]!)) end++;
  return text.slice(index, end);
}

/** The index just past the end of the string that starts at `index`. */
function stringEnd(text: string, index: number): number {
  const quote = text[index];
  for (index++; index < text.length && text[index] !== quote; index++) {
    if (text[index] === '\\') index++;
    else if (quote === '`' && text.startsWith('${', index)) index = closing(text, index + 1) - 1;
  }
  return index + 1;
}

/** The index just past the bracket that closes the one at `open`. */
function closing(text: string, open: number): number {
  const pairs: Record<string, string> = { '{': '}', '(': ')', '[': ']' };
  const stack: string[] = [];
  for (let index = open; index < text.length; index++) {
    const char = text[index]!;
    if (char === '"' || char === "'" || char === '`') index = stringEnd(text, index) - 1;
    else if (pairs[char]) stack.push(pairs[char]);
    else if (char === stack.at(-1)) {
      stack.pop();
      if (stack.length === 0) return index + 1;
    }
  }
  return text.length;
}

/**
 * The end of the expression or type at `index`: the first `,` `;` or closing bracket outside any brackets.
 * In a type, angle brackets count too, so `Record<string, X>` is one.
 */
function expressionEnd(text: string, index: number, type = false): number {
  let angles = 0;
  for (; index < text.length; index++) {
    const char = text[index]!;
    if (char === '"' || char === "'" || char === '`') index = stringEnd(text, index) - 1;
    else if (char === '(' || char === '[' || char === '{') index = closing(text, index) - 1;
    else if (text.startsWith('=>', index)) index++;
    else if (type && char === '<') angles++;
    else if (type && char === '>' && angles > 0) angles--;
    else if (angles === 0 && /[,;)\]}]/.test(char)) return index;
    else if (type && angles === 0 && char === '=') return index;
    // A type ends at a line break before a new statement, where a semicolon was left out: `} as const` then `const b`.
    else if (type && angles === 0 && char === '\n' && endsType(text, index) && /^\s*[\w$@]/.test(text.slice(index + 1, index + 80))) return index;
  }
  return text.length;
}

/** True where what comes before a line break could end a type, as `const` or `Theme[]` do and `|` or `,` don't. */
function endsType(text: string, index: number): boolean {
  let before = index - 1;
  while (before >= 0 && /[ \t\r]/.test(text[before]!)) before--;
  return /[\w$)\]}'"`]/.test(text[before] ?? '');
}

/** The string a template or quoted literal holds, or undefined for a template with `${}` in it. */
function stringAt(text: string, index: number): { value?: string; end: number } {
  const end = stringEnd(text, index);
  const inner = text.slice(index + 1, end - 1);
  if (text[index] === '`' && inner.includes('${')) return { end };
  return { value: inner.replace(/\\(.)/g, '$1'), end };
}

/** Every `at` in a value moved to one place: a value from another file is placed where this one names it. */
function placedAt(value: Value, at: number): Value {
  switch (value.kind) {
    case 'object':
      return { ...value, at, entries: new Map([...value.entries].map(([key, inner]) => [key, placedAt(inner, at)])) };
    case 'array':
      return { ...value, at, items: value.items.map((inner) => placedAt(inner, at)) };
    default:
      return { ...value, at };
  }
}

/** Objects merged as Mantine merges a theme: deeply, later keys winning. */
function merged(values: Value[], at: number): Value {
  const objects = values.filter((value): value is Extract<Value, { kind: 'object' }> => value.kind === 'object');
  if (objects.length === 0) return unknown(at);
  const entries = new Map<string, Value>();
  for (const object of objects) {
    for (const [key, value] of object.entries) {
      const before = entries.get(key);
      entries.set(key, before?.kind === 'object' && value.kind === 'object' ? merged([before, value], value.at) : value);
    }
  }
  return { at: objects.at(-1)!.at, kind: 'object', entries };
}

/** Mantine's `rem()` and `em()`. */
function converted(value: Value, units: 'rem' | 'em', at: number): Value {
  const scaled = (amount: string) => (units === 'rem' ? (amount === '0rem' ? amount : `calc(${amount} * var(--mantine-scale))`) : amount);
  const convert = (input: string | number): string => {
    if (input === 0 || input === '0') return `0${units}`;
    if (typeof input === 'number') return scaled(`${input / 16}${units}`);
    if (input === '' || /^(?:calc|clamp)\(|rgba\(/.test(input)) return input;
    if (input.includes(',')) return input.split(',').map(convert).join(',');
    if (input.includes(' ')) return input.split(' ').map(convert).join(' ');
    if (input.includes(units)) return scaled(input);
    const number = Number(input.replace('px', ''));
    return Number.isNaN(number) ? input : scaled(`${number / 16}${units}`);
  };
  if (value.kind !== 'string' && value.kind !== 'number') return unknown(at);
  return { at, kind: 'string', value: convert(value.value) };
}

/** What a call returns, for the few Mantine functions a theme is written with. */
function called(name: string, args: Value[], at: number): Value {
  const [first] = args;
  switch (name) {
    case 'createTheme':
      return first ?? unknown(at);
    case 'mergeMantineTheme':
      return args[1] ?? unknown(at);
    case 'mergeThemeOverrides':
      return merged(args, at);
    case 'rem':
    case 'em':
      return first ? converted(first, name, at) : unknown(at);
    case 'colorsTuple':
      if (first?.kind === 'string') return { at, kind: 'array', items: Array.from({ length: 10 }, () => first) };
      return first ?? unknown(at);
    case 'virtualColor': {
      if (first?.kind !== 'object') return unknown(at);
      const text = (key: string) => {
        const inner = first.entries.get(key);
        return inner?.kind === 'string' ? inner.value : undefined;
      };
      return { at, kind: 'virtual', name: text('name'), light: text('light'), dark: text('dark') };
    }
    case 'Array':
      // `Array(10).fill('#fff')`: ten of one color.
      return first?.kind === 'number' && first.value >= 0 && first.value <= 100 ? { at, kind: 'array', items: Array.from({ length: first.value }, () => unknown(at)) } : unknown(at);
    case 'generateColors':
      // Ten shades worked out when the page runs: the names are known and the values aren't.
      return { at, kind: 'array', items: Array.from({ length: 10 }, () => unknown(at)) };
    default:
      return unknown(at);
  }
}

/** Follows `.colors.ink[7]` from a value. */
function member(value: Value, key: string, at: number): Value {
  if (value.kind === 'object') return value.entries.get(key) ?? unknown(at);
  if (value.kind === 'array' && /^\d+$/.test(key)) return value.items[Number(key)] ?? unknown(at);
  return unknown(at);
}

/** A value with its names and shape kept and nothing known of what they hold. */
function namesOnly(value: Value): Value {
  if (value.kind === 'object') return { ...value, entries: new Map([...value.entries].map(([key, inner]) => [key, namesOnly(inner)])) };
  if (value.kind === 'array') return { ...value, items: value.items.map(namesOnly) };
  return unknown(value.at);
}

/**
 * What a value is when it may be either of two, as in `dark ? night : day`: what the two share. Where they differ, or
 * one can't be read, the names stay and the values aren't known, so a theme picked as the page runs still declares
 * its colors.
 */
function either(a: Value, b: Value): Value {
  if (a.kind === 'unknown') return namesOnly(b);
  if (b.kind === 'unknown') return namesOnly(a);
  if (a.kind === 'object' && b.kind === 'object') {
    const entries = new Map<string, Value>();
    for (const key of new Set([...a.entries.keys(), ...b.entries.keys()])) {
      const one = a.entries.get(key);
      const other = b.entries.get(key);
      entries.set(key, one && other ? either(one, other) : namesOnly((one ?? other)!));
    }
    return { at: a.at, kind: 'object', entries };
  }
  if (a.kind === 'array' && b.kind === 'array') {
    const items = Array.from({ length: Math.max(a.items.length, b.items.length) }, (_, index) => {
      const one = a.items[index];
      const other = b.items[index];
      return one && other ? either(one, other) : namesOnly((one ?? other)!);
    });
    return { at: a.at, kind: 'array', items };
  }
  if ((a.kind === 'string' || a.kind === 'number') && a.kind === b.kind && a.value === b.value) return a;
  if (a.kind === 'virtual' && b.kind === 'virtual' && a.name === b.name && a.light === b.light && a.dark === b.dark) return a;
  return unknown(a.at);
}

/** What `table[key]` may be when the key isn't known: any of the table's entries. */
function anyOf(value: Value): Value {
  const inner = value.kind === 'object' ? [...value.entries.values()] : value.kind === 'array' ? value.items : [];
  return inner.length ? inner.reduce(either) : unknown(value.at);
}

/** The operators outside any brackets between two places that choose between values: a ternary's `?` and `:`, `||` and `??`. */
function choices(text: string, start: number, stop: number): { at: number; operator: '?' | ':' | '||' | '??' }[] {
  const found: { at: number; operator: '?' | ':' | '||' | '??' }[] = [];
  for (let index = start; index < stop; index++) {
    const char = text[index]!;
    if (char === '"' || char === "'" || char === '`') index = stringEnd(text, index) - 1;
    else if (char === '(' || char === '[' || char === '{') index = closing(text, index) - 1;
    // A function's body is its own.
    else if (text.startsWith('=>', index)) break;
    else if (char === '?' && text[index + 1] === '?') found.push({ at: index++, operator: '??' });
    else if (char === '?' && text[index + 1] === '.' && !/\d/.test(text[index + 2] ?? '')) index++;
    else if (char === '?') found.push({ at: index, operator: '?' });
    else if (char === ':') found.push({ at: index, operator: ':' });
    else if (char === '|' && text[index + 1] === '|') found.push({ at: index++, operator: '||' });
  }
  return found;
}

/** `Object.entries`, `Object.values`, `Object.keys`, `Object.fromEntries` and `Object.assign`, on what can be read. */
function objectCall(name: string, args: Value[], at: number): Value {
  const [first] = args;
  switch (name) {
    case 'entries':
    case 'values':
    case 'keys': {
      if (first?.kind !== 'object' && first?.kind !== 'array') return unknown(at);
      const pairs: [string, Value][] = first.kind === 'object' ? [...first.entries] : first.items.map((item, index) => [String(index), item]);
      const key = (text: string): Value => ({ at, kind: 'string', value: text });
      const items = pairs.map(([text, item]): Value => (name === 'values' ? item : name === 'keys' ? key(text) : { at, kind: 'array', items: [key(text), item] }));
      return { at, kind: 'array', items };
    }
    case 'fromEntries': {
      if (first?.kind !== 'array') return unknown(at);
      const entries = new Map<string, Value>();
      for (const pair of first.items) {
        const key = pair.kind === 'array' ? pair.items[0] : undefined;
        if (key?.kind !== 'string' && key?.kind !== 'number') return unknown(at);
        entries.set(String(key.value), pair.kind === 'array' ? (pair.items[1] ?? unknown(at)) : unknown(at));
      }
      return { at, kind: 'object', entries };
    }
    case 'assign':
    case 'freeze':
      return name === 'freeze' ? (first ?? unknown(at)) : merged(args, at);
    default:
      return unknown(at);
  }
}

/** The few array methods a table of colors is turned into a palette with. */
function methodCall(value: Value, name: string, args: Value[], from: Source): Value {
  const [first] = args;
  const at = value.at;
  if (value.kind !== 'array') return unknown(at);
  switch (name) {
    case 'map':
      if (first?.kind !== 'function') return unknown(at);
      return { at, kind: 'array', items: value.items.map((item, index) => returned(first, [item, { at, kind: 'number', value: index }], at, from)) };
    case 'fill':
      return { at, kind: 'array', items: value.items.map(() => first ?? unknown(at)) };
    case 'join': {
      const parts = value.items.map((item) => (item.kind === 'string' || item.kind === 'number' ? String(item.value) : undefined));
      if (parts.some((part) => part === undefined)) return unknown(at);
      return { at, kind: 'string', value: parts.join(first?.kind === 'string' ? first.value : ',') };
    }
    default:
      return unknown(at);
  }
}

/** `import a, { b as c } from 'x'`, and `export { b as c } from 'x'`, which hands on what it imports. */
const IMPORT = /\b(?:import(?=[\s{])\s*(?!type\b)(?:([\w$]+)\s*,?\s*)?|export\s*)(?:\{([^}]*)\})?\s*from\s*['"]([^'"]+)['"]/g;
const ENDINGS = ['', '.ts', '.tsx', '.js', '.jsx', '.mts', '.mjs', '/index.ts', '/index.tsx', '/index.js', '/index.jsx'];
/** Bigger than this is a bundle of something else, not a theme. */
const MAX_SIZE = 4 * 1024 * 1024;

/** The names a list like `{ b as c, d }` brings in, as the name used here → the name it's given there. */
function namesIn(list: string | undefined): Map<string, string> {
  const names = new Map<string, string>();
  for (const part of list?.split(',') ?? []) {
    const [from, as = from] = part.replace(/^\s*type\s+/, '').split(/\s+as\s+/).map((word) => word.trim());
    if (from && as) names.set(as, from);
  }
  return names;
}

/** Stripped once per file, since a package's bundle can be large and is looked in many times. */
const stripped = new Map<string, { raw: string; text: string }>();

function sourceAt(file: string, raw: string, from: Source): Source {
  let known = stripped.get(file);
  if (known?.raw !== raw) {
    known = { raw, text: withoutComments(raw) };
    stripped.set(file, known);
  }
  return { file, text: known.text, read: from.read, depth: from.depth + 1 };
}

/** The file and the name a local name was imported as, from the project's own modules or a package of its own. */
function importOf(source: Source, name: string): { source: Source; name: string } | undefined {
  if (source.depth > 4) return undefined;
  for (const match of source.text.matchAll(IMPORT)) {
    const [whole, fallback, named, path] = match;
    let exported: string | undefined;
    if (fallback === name) exported = 'default';
    // `import { x as y }` gives the name `y` here; `export { x as y } from` gives it to whoever imports this file.
    for (const [as, from] of namesIn(named)) if (as === name) exported = from;
    if (!exported || (whole.startsWith('export') && !named)) continue;
    const found = moduleAt(source, path!);
    if (found) return { source: found, name: exported };
  }
  // `export * from './tokens.js'` hands on every name that file exports: MedBrains' design system gets its spacing
  // this way (accuracy/README.md, unseen14).
  for (const [, path] of source.text.matchAll(EXPORT_ALL)) {
    const found = moduleAt(source, path!);
    if (found && exports(found, name)) return { source: found, name };
  }
  return undefined;
}

/** `export * from 'x'`, which hands on all that `x` exports. */
const EXPORT_ALL = /\bexport\s*\*\s*from\s*['"]([^'"]+)['"]/g;

/** Whether a module exports a name, itself or by handing on another's. */
function exports(source: Source, name: string): boolean {
  const word = name.replace(/\$/g, '\\$');
  if (new RegExp(`\\bexport\\s+(?:const|let|var|function\\*?|class)\\s+${word}(?![\\w$])`).test(source.text)) return true;
  for (const list of source.text.matchAll(/\bexport\s*\{([^}]*)\}/g)) if (namesIn(list[1]).has(name)) return true;
  if (source.depth > 4) return false;
  for (const [, path] of source.text.matchAll(EXPORT_ALL)) {
    const found = moduleAt(source, path!);
    if (found && exports(found, name)) return true;
  }
  return false;
}

/**
 * The module an import's path leads to. TypeScript lets `./tokens.js` name `./tokens.ts`, so a script's own
 * extension is tried as the TypeScript one too.
 */
function moduleAt(source: Source, path: string): Source | undefined {
  const one = /^\.{1,2}\//.test(path) ? resolve(dirname(source.file), path) : (aliased(source, path) ?? packageEntry(source, path));
  for (const base of one ? [one] : byConvention(source, path)) {
    const typed = base.match(/^(.*)\.([cm]?)js(x?)$/);
    const candidates = [...ENDINGS.map((ending) => base + ending), ...(typed ? [`${typed[1]}.${typed[2]}ts${typed[3]}`] : [])];
    for (const file of candidates) {
      const text = file === base && !/\.[cm]?[jt]sx?$/.test(file) ? undefined : source.read(file);
      if (text !== undefined && text.length <= MAX_SIZE) return sourceAt(file, text, source);
    }
  }
  return undefined;
}

/**
 * Where `@/theme` or `~/theme` usually goes when no config says: `src/theme` in the nearest package, or `theme` at its
 * top. Vite sets the alias in its own config, and WXT and Nuxt in a tsconfig they write when the project is installed.
 */
function byConvention(source: Source, path: string): string[] {
  if (!/^[@~]\//.test(path)) return [];
  for (let dir = dirname(source.file); ; dir = dirname(dir)) {
    if (source.read(resolve(dir, 'package.json')) !== undefined) return [resolve(dir, 'src', path.slice(2)), resolve(dir, path.slice(2))];
    if (dirname(dir) === dir) return [];
  }
}

/** The names this file imports Mantine's functions under → Mantine's own: `cd` → `createTheme` for `createTheme as cd`. */
function mantineNames(source: Source): Map<string, string> {
  const names = new Map<string, string>();
  for (const match of source.text.matchAll(IMPORT)) {
    if (/^@mantine\//.test(match[3]!)) for (const [as, from] of namesIn(match[2])) names.set(as, from);
  }
  return names;
}

/**
 * The file a package's import leads to, for a theme kept in a package the project depends on, like a company's own
 * design system: `@acme/ui` is the module its package.json's `exports` or `module` names. Not Mantine's own, whose
 * defaults are already read from its stylesheet.
 */
function packageEntry(source: Source, path: string): string | undefined {
  if (/^(?:@mantine\/|node:|[./])/.test(path)) return undefined;
  const parts = path.split('/');
  const count = path.startsWith('@') ? 2 : 1;
  const name = parts.slice(0, count).join('/');
  const subpath = ['.', ...parts.slice(count)].join('/');
  for (let dir = dirname(source.file); ; dir = dirname(dir)) {
    const root = resolve(dir, 'node_modules', name);
    const text = source.read(resolve(root, 'package.json'));
    if (text !== undefined) {
      const json = parse(text) as { exports?: unknown; module?: string; main?: string } | undefined;
      const entry = exportFor(json?.exports, subpath) ?? (subpath === '.' ? (json?.module ?? json?.main ?? 'index.js') : subpath);
      return resolve(root, entry);
    }
    if (dirname(dir) === dir) return undefined;
  }
}

/** The file an `exports` field gives for a subpath, taking the conditions for code that runs: not `types`. */
export function exportFor(exports: unknown, subpath: string): string | undefined {
  if (typeof exports === 'string') return subpath === '.' ? exports : undefined;
  if (!exports || typeof exports !== 'object') return undefined;
  const entries = exports as Record<string, unknown>;
  const keyed = Object.keys(entries).some((key) => key.startsWith('.'));
  if (keyed) return exportFor(entries[subpath], '.');
  for (const condition of ['import', 'module', 'browser', 'default', 'require']) {
    const found = exportFor(entries[condition], '.');
    if (found) return found;
  }
  return undefined;
}

/**
 * Where an import through a `paths` alias in the nearest tsconfig.json or jsconfig.json goes: Next's `@/theme` is
 * `src/theme`. Undefined for a package's.
 */
function aliased(source: Source, path: string): string | undefined {
  for (let dir = dirname(source.file); ; dir = dirname(dir)) {
    for (const name of ['tsconfig.json', 'jsconfig.json']) {
      if (source.read(resolve(dir, name)) !== undefined) return aliasedIn(source, resolve(dir, name), path, new Set());
    }
    if (dirname(dir) === dir) return undefined;
  }
}

/** The same from one config, then from those it extends or refers to: Vite's `tsconfig.app.json`, WXT's `.wxt/tsconfig.json`. */
function aliasedIn(source: Source, config: string, path: string, seen: Set<string>): string | undefined {
  if (seen.has(config) || seen.size > 8) return undefined;
  seen.add(config);
  const text = source.read(config);
  if (text === undefined) return undefined;
  const json = parse(text) as
    | { compilerOptions?: { baseUrl?: string; paths?: Record<string, string[]> }; extends?: string | string[]; references?: { path?: string }[] }
    | undefined;
  const dir = dirname(config);
  const options = json?.compilerOptions;
  const base = resolve(dir, options?.baseUrl ?? '.');
  for (const [pattern, targets] of Object.entries(options?.paths ?? {})) {
    const [before, after = ''] = pattern.split('*');
    const wild = pattern.includes('*');
    if (wild ? !(path.startsWith(before!) && path.endsWith(after) && path.length >= before!.length + after.length) : path !== pattern) continue;
    const rest = wild ? path.slice(before!.length, path.length - after.length) : '';
    const [target] = targets;
    if (target) return resolve(base, target.replace('*', rest));
  }
  const others = [
    ...[json?.extends ?? []].flat().filter((one) => typeof one === 'string' && one.startsWith('.')),
    ...(json?.references ?? []).flatMap((one) => (typeof one?.path === 'string' ? [one.path] : [])),
  ];
  for (const other of others) {
    const file = resolve(dir, other);
    const found = aliasedIn(source, file.endsWith('.json') ? file : source.read(`${file}.json`) !== undefined ? `${file}.json` : resolve(file, 'tsconfig.json'), path, seen);
    if (found) return found;
  }
  return undefined;
}

/** Reads the values of expressions in one file. */
class Reading {
  /** Names being worked out, so a name that refers to itself isn't followed forever. */
  private resolving = new Set<string>();
  /** What this file imports from Mantine, by the names it uses. */
  private mantine?: Map<string, string>;

  constructor(private source: Source) {}

  /** The value of the expression at `index`, and where it ends. */
  expression(index: number, scope: Scope = new Map()): { value: Value; end: number } {
    const { text } = this.source;
    const start = skipSpace(text, index);
    let { value, end } = this.primary(start, scope);
    const next = skipSpace(text, end);
    // A line break before a new statement ends it, where a semicolon was left out.
    if (text.slice(end, next).includes('\n') && /[\w$'"`@#{}<]/.test(text[next] ?? '')) return { value, end };
    end = next;
    // A choice between values, like a ternary or `a || b`, is either of them. Anything else worked out from operators isn't read.
    if (end < text.length && !/[,;)\]}]/.test(text[end]!)) {
      const stop = expressionEnd(text, end);
      return { value: this.chosen(start, stop, scope) ?? unknown(value.at), end: stop };
    }
    return { value, end };
  }

  /** What `a ? b : c`, `a || b` or `a ?? b` between two places may be, or undefined where that isn't what is there. */
  private chosen(start: number, stop: number, scope: Scope): Value | undefined {
    const found = choices(this.source.text, start, stop);
    const question = found.findIndex(({ operator }) => operator === '?');
    if (question !== -1) {
      // Its own `:` is the first that doesn't belong to a ternary inside it.
      let inner = 0;
      for (const { at, operator } of found.slice(question + 1)) {
        if (operator === '?') inner++;
        else if (operator === ':' && inner-- === 0) return either(this.between(found[question]!.at + 1, at, scope), this.between(at + 1, stop, scope));
      }
      return undefined;
    }
    if (found.length === 0 || found.some(({ operator }) => operator === ':')) return undefined;
    const edges = [start, ...found.flatMap(({ at }) => [at, at + 2]), stop];
    const parts: Value[] = [];
    for (let index = 0; index < edges.length; index += 2) parts.push(this.between(edges[index]!, edges[index + 1]!, scope));
    return parts.reduce(either);
  }

  /** The value of the expression that fills `start` to `stop`. */
  private between(start: number, stop: number, scope: Scope): Value {
    const { text } = this.source;
    const from = skipSpace(text, start);
    if (from >= stop) return unknown(start);
    const { value, end } = this.primary(from, scope);
    if (skipSpace(text, end) >= stop) return value;
    return this.chosen(from, stop, scope) ?? unknown(from);
  }

  private primary(index: number, scope: Scope): { value: Value; end: number } {
    const { text } = this.source;
    const char = text[index];
    if (char === undefined) return { value: unknown(index), end: index };
    if (char === '{') return this.object(index, scope);
    if (char === '[') return this.array(index, scope);
    if (char === '"' || char === "'" || char === '`') {
      const { value, end } = stringAt(text, index);
      return this.postfix(value === undefined ? unknown(index) : { at: index, kind: 'string', value }, end, scope);
    }
    const number = text.slice(index).match(/^-?(?:\d[\d_]*\.?\d*|\.\d+)(?:e[+-]?\d+)?/i);
    if (number) return this.postfix({ at: index, kind: 'number', value: Number(number[0].replace(/_/g, '')) }, index + number[0].length, scope);
    if (char === '(') {
      const close = closing(text, index);
      const after = skipSpace(text, close);
      const arrow = text.startsWith('=>', after) ? after : this.arrowAfterType(after);
      if (arrow !== undefined) return this.arrow(text.slice(index + 1, close - 1), arrow + 2, index);
      const inner = this.expression(index + 1, scope);
      return this.postfix(inner.value, close, scope);
    }
    const word = readWord(text, index);
    if (!word) return { value: unknown(index), end: expressionEnd(text, index) };
    let end = index + word.length;
    if (word === 'async') return this.primary(skipSpace(text, end), scope);
    if (word === 'function') {
      const open = text.indexOf('(', end);
      const close = closing(text, open);
      return this.arrowBody(text.slice(open + 1, close - 1), text.indexOf('{', close), index);
    }
    const after = skipSpace(text, end);
    if (text.startsWith('=>', after)) return this.arrow(word, after + 2, index);
    if (/^(?:true|false|null|undefined|new|this|typeof|void)$/.test(word)) {
      return { value: unknown(index), end: expressionEnd(text, index) };
    }
    // A name and what follows it: `theme.colors.ink[7]`, `rem(12)`, `Button.extend({…})`.
    const path = [word];
    for (;;) {
      const next = skipSpace(text, end);
      if (text[next] === '.' || text.startsWith('?.', next)) {
        const start = skipSpace(text, next + (text[next] === '.' ? 1 : 2));
        const key = readWord(text, start);
        if (!key) break;
        path.push(key);
        end = start + key.length;
      } else if (text[next] === '[' || text[next] === '(' || text[next] === '!' || /^(?:as|satisfies)\b/.test(text.slice(next))) {
        break;
      } else break;
    }
    const next = skipSpace(text, end);
    if (text[next] === '(') {
      const close = closing(text, next);
      const args = this.list(next + 1, close - 1, scope);
      // A bundle calls Mantine's functions by the short names it imports them as: `cd({…})` for `createTheme`.
      this.mantine ??= mantineNames(this.source);
      // A table turned into a palette: `Object.fromEntries(Object.entries(colors).map(…))`.
      if (path.length === 2 && path[0] === 'Object') return this.postfix(objectCall(path[1]!, args, index), close, scope);
      const name = (path.length === 1 ? this.mantine.get(path[0]!) : undefined) ?? path.at(-1)!;
      // `Button.extend(…)` and the like are a component's, not a theme value.
      const value = path.length === 1 || /^(?:createTheme|mergeMantineTheme|mergeThemeOverrides|rem|em|colorsTuple|virtualColor|generateColors)$/.test(name)
        ? called(name, args, index)
        : unknown(index);
      return this.postfix(value, close, scope);
    }
    let value = this.named(word, index, scope);
    for (const key of path.slice(1)) value = member(value, key, index);
    return this.postfix(value, end, scope);
  }

  /** `[7]`, `!`, `as const` and `satisfies X` after a value. */
  private postfix(value: Value, index: number, scope: Scope): { value: Value; end: number } {
    const { text } = this.source;
    for (;;) {
      const next = skipSpace(text, index);
      if (text[next] === '!' && text[next + 1] !== '=') index = next + 1;
      else if (text[next] === '[') {
        const close = closing(text, next);
        const key = this.expression(next + 1, scope).value;
        value = key.kind === 'string' || key.kind === 'number' ? member(value, String(key.value), value.at) : anyOf(value);
        index = close;
      } else if (text[next] === '.' && WORD.test(text[next + 1] ?? '')) {
        const key = readWord(text, next + 1);
        const open = skipSpace(text, next + 1 + key.length);
        if (text[open] === '(') {
          // `.map(…)`, `.fill(…)` and `.join(…)` on a table; any other method isn't read.
          const close = closing(text, open);
          value = methodCall(value, key, this.list(open + 1, close - 1, scope), this.source);
          index = close;
        } else {
          value = member(value, key, value.at);
          index = next + 1 + key.length;
        }
      } else if (/^(?:as|satisfies)\b/.test(text.slice(next))) {
        index = expressionEnd(text, next + 3, true);
      } else return { value, end: index };
    }
  }

  /** The `=>` after `(…): Type`, if there is one. */
  private arrowAfterType(index: number): number | undefined {
    const { text } = this.source;
    if (text[index] !== ':') return undefined;
    const end = expressionEnd(text, index + 1, true);
    return text.startsWith('=>', end) ? end : undefined;
  }

  private arrow(params: string, body: number, at: number): { value: Value; end: number } {
    const { text } = this.source;
    const start = skipSpace(text, body);
    const value: Value = { at, kind: 'function', params: paramNames(params), body: start, source: this.source };
    return { value, end: text[start] === '{' ? closing(text, start) : expressionEnd(text, start) };
  }

  /** A `function (…) {…}`: its body is what it returns first. */
  private arrowBody(params: string, open: number, at: number): { value: Value; end: number } {
    const value: Value = { at, kind: 'function', params: paramNames(params), body: open, source: this.source };
    return { value, end: closing(this.source.text, open) };
  }

  private object(open: number, scope: Scope): { value: Value; end: number } {
    const { text } = this.source;
    const close = closing(text, open);
    const entries = new Map<string, Value>();
    let index = open + 1;
    while (index < close - 1) {
      index = skipSpace(text, index);
      if (index >= close - 1) break;
      if (text[index] === ',') {
        index++;
        continue;
      }
      if (text.startsWith('...', index)) {
        const { value, end } = this.expression(index + 3, scope);
        if (value.kind === 'object') for (const [key, inner] of value.entries) entries.set(key, inner);
        index = end;
        continue;
      }
      let key: string | undefined;
      let end: number;
      if (text[index] === '"' || text[index] === "'" || text[index] === '`') {
        const read = stringAt(text, index);
        key = read.value;
        end = read.end;
      } else if (text[index] === '[') {
        end = closing(text, index);
      } else {
        const word = text.slice(index).match(/^[\w$]+/)?.[0];
        if (!word) {
          index = expressionEnd(text, index) + 1;
          continue;
        }
        key = word;
        end = index + word.length;
      }
      const next = skipSpace(text, end);
      if (text[next] === ':') {
        const { value, end: valueEnd } = this.expression(next + 1, scope);
        if (key !== undefined) entries.set(key, value);
        index = valueEnd;
      } else if (text[next] === '(') {
        // A method: not a value.
        const body = text.indexOf('{', closing(text, next));
        index = body === -1 ? close : closing(text, body);
      } else {
        // `{ stamp, ink }`
        if (key !== undefined) entries.set(key, this.named(key, index, scope));
        index = next;
      }
    }
    return this.postfix({ at: open, kind: 'object', entries }, close, scope);
  }

  private array(open: number, scope: Scope): { value: Value; end: number } {
    const close = closing(this.source.text, open);
    return this.postfix({ at: open, kind: 'array', items: this.list(open + 1, close - 1, scope) }, close, scope);
  }

  /** Comma-separated values from `start` to `stop`. */
  private list(start: number, stop: number, scope: Scope): Value[] {
    const { text } = this.source;
    const items: Value[] = [];
    let index = start;
    while (index < stop) {
      index = skipSpace(text, index);
      if (index >= stop) break;
      if (text.startsWith('...', index)) {
        const { value, end } = this.expression(index + 3, scope);
        if (value.kind === 'array') items.push(...value.items);
        index = end + 1;
        continue;
      }
      const { value, end } = this.expression(index, scope);
      items.push(value);
      index = end + 1;
    }
    return items;
  }

  /** What a name stands for: a parameter, a `const` in this file, or something the file imports from the project. */
  named(name: string, at: number, scope: Scope = new Map()): Value {
    const inScope = scope.get(name);
    if (inScope) return inScope;
    if (this.resolving.has(name)) return unknown(at);
    this.resolving.add(name);
    try {
      const { text } = this.source;
      const declared = new RegExp(`\\b(?:const|let|var)\\s+${escape(name)}\\s*(?=[:=])`).exec(text);
      if (declared) {
        let index = declared.index + declared[0].length;
        if (text[index] === ':') index = expressionEnd(text, index + 1, true);
        if (text[index] === '=') return this.expression(index + 1).value;
      }
      const fn = new RegExp(`\\bfunction\\s+${escape(name)}\\s*\\(`).exec(text);
      if (fn) {
        const open = fn.index + fn[0].length - 1;
        const close = closing(text, open);
        return { at: fn.index, kind: 'function', params: paramNames(text.slice(open + 1, close - 1)), body: text.indexOf('{', close), source: this.source };
      }
      // One of several declared together, as a bundle writes them: `const a = 1, b = createTheme({…})`.
      const listed = this.declaredInList(name);
      if (listed !== undefined) return this.expression(listed).value;
      // A bundle exports its names in a list at the end: `export { qW as MANTINE_THEME }`.
      for (const list of text.matchAll(/\bexport\s*\{([^}]*)\}(?!\s*from)/g)) {
        const local = namesIn(list[1]).get(name);
        if (local && local !== name) return this.named(local, at, scope);
      }
      const imported = importOf(this.source, name);
      if (imported) {
        const other = new Reading(imported.source);
        const value = imported.name === 'default' ? other.defaultExport() : other.named(imported.name, 0);
        // A function keeps its own file, to be read there when it's called.
        return value.kind === 'function' ? value : placedAt(value, at);
      }
      return unknown(at);
    } finally {
      this.resolving.delete(name);
    }
  }

  /** Where the value starts of a name declared after a comma in a `const`, `let` or `var` list. */
  private declaredInList(name: string): number | undefined {
    const { text } = this.source;
    if (!new RegExp(`,\\s*${escape(name)}\\s*=(?![=>])`).test(text)) return undefined;
    for (const declaration of text.matchAll(/\b(?:const|let|var)\s+/g)) {
      let index = declaration.index + declaration[0].length;
      for (;;) {
        const word = readWord(text, index);
        if (!word) break;
        let next = skipSpace(text, index + word.length);
        if (text[next] === ':') next = expressionEnd(text, next + 1, true);
        if (text[next] !== '=') break;
        if (word === name) return next + 1;
        const end = expressionEnd(text, next + 1);
        if (text[end] !== ',') break;
        index = skipSpace(text, end + 1);
      }
    }
    return undefined;
  }

  private defaultExport(): Value {
    const match = /\bexport\s+default\s+/.exec(this.source.text);
    return match ? this.expression(match.index + match[0].length).value : unknown(0);
  }
}

const escape = (name: string) => name.replace(/\$/g, '\\$');

/** The parts of a list split at its top-level commas. */
function topLevel(list: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index <= list.length; index++) {
    const char = list[index];
    if (char === '(' || char === '[' || char === '{' || char === '<') depth++;
    else if (char === ')' || char === ']' || char === '}' || char === '>') depth--;
    else if ((char === ',' && depth === 0) || char === undefined) {
      parts.push(list.slice(start, index).trim());
      start = index + 1;
    }
  }
  return parts;
}

/**
 * A function's parameters, without their types or defaults: a name, or a pattern that takes a value apart, as in
 * `([key, values]) => …` or `({ name }) => …`.
 */
function paramNames(params: string): string[] {
  return topLevel(params).map((param) => {
    if (param.startsWith('[') || param.startsWith('{')) return param.slice(0, closing(param, 0));
    return param.match(/^[\w$]+/)?.[0] ?? '';
  });
}

/** Puts a value in scope under a parameter's name, or under each name its pattern takes apart. */
function bind(scope: Scope, param: string, value: Value) {
  if (param.startsWith('[')) {
    topLevel(param.slice(1, -1)).forEach((part, index) => part && bind(scope, part.replace(/\s*=.*$/s, ''), member(value, String(index), value.at)));
  } else if (param.startsWith('{')) {
    for (const part of topLevel(param.slice(1, -1))) {
      const [key, alias] = part.replace(/\s*=.*$/s, '').split(/\s*:\s*/);
      if (key && /^[\w$]+$/.test(key)) bind(scope, alias ?? key, member(value, key, value.at));
    }
  } else if (param) scope.set(param, value);
}

/** What a function returns when it's called with these values. */
function returned(fn: Extract<Value, { kind: 'function' }>, args: Value[], at: number, from: Source): Value {
  const { text } = fn.source;
  const scope: Scope = new Map();
  fn.params.forEach((param, index) => bind(scope, param, args[index] ?? unknown(at)));
  const reading = new Reading(fn.source);
  let start = fn.body;
  if (text[start] === '{') {
    // The first `return` at the top of the body.
    const close = closing(text, start);
    let index = start + 1;
    start = -1;
    while (index < close - 1) {
      const char = text[index]!;
      if (char === '"' || char === "'" || char === '`') index = stringEnd(text, index);
      else if (char === '{' || char === '(' || char === '[') index = closing(text, index);
      else if (/^return\b/.test(text.slice(index, index + 7)) && !WORD.test(text[index - 1] ?? '')) {
        start = index + 6;
        break;
      } else index++;
    }
    if (start === -1) return unknown(at);
  }
  const { value } = reading.expression(start, scope);
  return fn.source.file === from.file ? value : placedAt(value, at);
}

/** One custom property Mantine sets, where it's set, and the place in the file that sets it. */
export interface MantineDeclaration {
  scheme: 'all' | 'light' | 'dark';
  name: string;
  /** Undefined when it can't be read without running the code. */
  value?: string;
  /** Left without a value on purpose: Mantine works it out differently in each version. */
  versioned?: boolean;
  /** The offset in the file. */
  at: number;
}

const SIZES: [string, string][] = [
  ['breakpoints', 'breakpoint'],
  ['spacing', 'spacing'],
  ['fontSizes', 'font-size'],
  ['lineHeights', 'line-height'],
  ['shadows', 'shadow'],
  ['radius', 'radius'],
];

/** Mantine's own colors, whose variants a theme's `primaryShade` changes too. */
const DEFAULT_COLORS = ['dark', 'gray', 'red', 'pink', 'grape', 'violet', 'indigo', 'blue', 'cyan', 'teal', 'green', 'lime', 'yellow', 'orange'];

const text = (value: Value | undefined): string | undefined => {
  if (value?.kind === 'number') return String(value.value);
  if (value?.kind !== 'string') return undefined;
  // A value has to fit in a declaration: `"Nunito", sans-serif;` loses its semicolon.
  const plain = value.value.trim().replace(/;+$/, '');
  return /[;{}\n]/.test(plain) ? undefined : plain;
};

/** The custom properties a theme makes Mantine set. */
function themeDeclarations(theme: Value): MantineDeclaration[] {
  if (theme.kind !== 'object') return [];
  const found: MantineDeclaration[] = [];
  const set = (scheme: MantineDeclaration['scheme'], name: string, value: string | undefined, at: number, versioned = false) =>
    found.push({ scheme, name, value, at, ...(versioned ? { versioned } : {}) });
  const get = (key: string) => theme.entries.get(key);

  for (const [key, suffix] of SIZES) {
    const sizes = get(key);
    if (sizes?.kind !== 'object') continue;
    for (const [size, value] of sizes.entries) set('all', `--mantine-${suffix}-${size}`, text(value), value.at);
    if (key === 'lineHeights' && sizes.entries.has('md')) set('all', '--mantine-line-height', text(sizes.entries.get('md')), sizes.entries.get('md')!.at);
  }
  for (const [key, name] of [
    ['white', '--mantine-color-white'],
    ['black', '--mantine-color-black'],
    ['fontFamily', '--mantine-font-family'],
    ['fontFamilyMonospace', '--mantine-font-family-monospace'],
    ['scale', '--mantine-scale'],
  ] as const) {
    const value = get(key);
    if (value) set('all', name, text(value), value.at);
  }
  const black = get('black');
  if (black) set('light', '--mantine-color-text', text(black), black.at);
  const white = get('white');
  if (white) set('light', '--mantine-color-body', text(white), white.at);

  const radius = get('defaultRadius');
  if (radius) {
    const named = radius.kind === 'string' && /^[a-z]+$/.test(radius.value);
    set('all', '--mantine-radius-default', named ? `var(--mantine-radius-${(radius as { value: string }).value})` : text(converted(radius, 'rem', radius.at)), radius.at);
  }

  const headings = get('headings');
  if (headings?.kind === 'object') {
    const family = headings.entries.get('fontFamily');
    if (family) set('all', '--mantine-font-family-headings', text(family), family.at);
    const weight = headings.entries.get('fontWeight');
    if (weight) set('all', '--mantine-heading-font-weight', text(weight), weight.at);
    const sizes = headings.entries.get('sizes');
    if (sizes?.kind === 'object') {
      for (const [heading, size] of sizes.entries) {
        if (size.kind !== 'object') continue;
        for (const [key, suffix] of [['fontSize', 'font-size'], ['lineHeight', 'line-height'], ['fontWeight', 'font-weight']]) {
          const value = size.entries.get(key!);
          if (value) set('all', `--mantine-${heading}-${suffix}`, text(value), value.at);
        }
      }
    }
  }

  // Which shade is a color's own in each scheme: Mantine's are 6 and 8.
  const shade = get('primaryShade');
  const shadeIn = (scheme: 'light' | 'dark') => {
    const value = shade?.kind === 'object' ? shade.entries.get(scheme) : shade;
    return value?.kind === 'number' ? value.value : scheme === 'light' ? 6 : 8;
  };
  const colors = get('colors');
  const own = colors?.kind === 'object' ? colors.entries : new Map<string, Value>();

  /**
   * A color's variants in a scheme. Those Mantine works out from a shade's value differ between its versions,
   * so only their names are given.
   */
  const variants = (scheme: 'light' | 'dark', name: string, at: number) => {
    const primary = shadeIn(scheme);
    const color = (index: number) => `var(--mantine-color-${name}-${index})`;
    set(scheme, `--mantine-color-${name}-text`, scheme === 'light' ? `var(--mantine-color-${name}-filled)` : color(4), at);
    set(scheme, `--mantine-color-${name}-filled`, color(primary), at);
    set(scheme, `--mantine-color-${name}-filled-hover`, color(primary === 9 ? 8 : primary + 1), at);
    set(scheme, `--mantine-color-${name}-outline`, color(scheme === 'light' ? primary : Math.max(primary - 4, 0)), at);
    for (const variant of ['light', 'light-hover', 'light-color', 'outline-hover']) set(scheme, `--mantine-color-${name}-${variant}`, undefined, at, true);
  };
  const shades = (value: Value | undefined) =>
    Array.from({ length: 10 }, (_, index) => (value?.kind === 'array' ? value.items[index] : undefined));

  for (const [name, value] of own) {
    if (value.kind === 'virtual') {
      // A color that is one of two others, by scheme.
      for (const scheme of ['light', 'dark'] as const) {
        const from = own.get(value[scheme] ?? '');
        shades(from).forEach((item, index) => set(scheme, `--mantine-color-${value.name ?? name}-${index}`, text(item), value.at));
        variants(scheme, value.name ?? name, value.at);
      }
      continue;
    }
    shades(value).forEach((item, index) => set('all', `--mantine-color-${name}-${index}`, text(item), item?.at ?? value.at));
    variants('light', name, value.at);
    variants('dark', name, value.at);
  }
  if (shade) for (const name of DEFAULT_COLORS) if (!own.has(name)) for (const scheme of ['light', 'dark'] as const) variants(scheme, name, shade.at);

  const primary = get('primaryColor');
  if (primary?.kind === 'string' || shade) {
    const name = primary?.kind === 'string' ? primary.value : 'blue';
    const at = (primary ?? shade)!.at;
    for (let index = 0; index < 10; index++) set('all', `--mantine-primary-color-${index}`, `var(--mantine-color-${name}-${index})`, at);
    for (const variant of ['filled', 'filled-hover', 'light', 'light-hover', 'light-color']) {
      set('all', `--mantine-primary-color-${variant}`, `var(--mantine-color-${name}-${variant})`, at);
    }
    set('light', '--mantine-color-anchor', `var(--mantine-color-${name}-${shadeIn('light')})`, at);
    set('dark', '--mantine-color-anchor', `var(--mantine-color-${name}-4)`, at);
  }
  return found;
}

/** The custom properties a `cssVariablesResolver` returns. */
function resolverDeclarations(result: Value): MantineDeclaration[] {
  if (result.kind !== 'object') return [];
  const found: MantineDeclaration[] = [];
  for (const [key, scheme] of [['variables', 'all'], ['light', 'light'], ['dark', 'dark']] as const) {
    const group = result.entries.get(key);
    if (group?.kind !== 'object') continue;
    for (const [name, value] of group.entries) if (name.startsWith('--')) found.push({ scheme, name, value: text(value), at: value.at });
  }
  return found;
}

/** Where a theme is written: `createTheme(`, a typed `MantineThemeOverride`, and the like. */
const THEME = /\b(?:createTheme|mergeMantineTheme|mergeThemeOverrides)\s*\(|\b(?:const|let|var)\s+[\w$]+\s*:\s*(?:MantineThemeOverride|Partial<MantineTheme>)\s*=/g;
/** A resolver given a type: `const resolver: CSSVariablesResolver = …`. */
const RESOLVER = /\b(?:const|let|var)\s+[\w$]+\s*:\s*CSSVariablesResolver\s*=/g;

/** True for a script that may hand Mantine a theme. */
export const hasMantineTheme = (text: string) =>
  /\b(?:createTheme|mergeMantineTheme|mergeThemeOverrides)\s*(?:\(|as\s+[\w$]+)|\bMantineThemeOverride\b|\bCSSVariablesResolver\b|\bcssVariablesResolver\s*=\s*\{|<\w*Provider\b[^>]*\btheme=\{/.test(text);

/** Every custom property the Mantine themes in a script make Mantine set. */
export function mantineDeclarations(file: string, text: string, read: Reader): MantineDeclaration[] {
  if (!hasMantineTheme(text)) return [];
  const source: Source = { file, text: withoutComments(text), read, depth: 0 };
  const reading = new Reading(source);
  const found: MantineDeclaration[] = [];
  const themes: Value[] = [];
  const seen = new Set<string>();
  const once = (value: Value) => {
    const key = value.kind === 'function' ? `${value.source.file}:${value.at}` : `${value.kind}:${value.at}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  };
  const addTheme = (value: Value) => {
    if (value.kind !== 'object' || !once(value)) return;
    themes.push(value);
    found.push(...themeDeclarations(value));
  };
  const addResolver = (value: Value, theme: Value | undefined, at: number) => {
    if (value.kind !== 'function' || !once(value)) return;
    found.push(...resolverDeclarations(returned(value, [theme ?? unknown(at)], at, source)));
  };

  for (const match of source.text.matchAll(THEME)) {
    const start = match[0].endsWith('=') ? match.index + match[0].length : match.index;
    addTheme(reading.expression(start).value);
  }
  // The same under another name: `import { createTheme as createMantineTheme }`, as itskai.me writes it.
  for (const [as, name] of mantineNames(source)) {
    if (as === name || !/^(?:createTheme|mergeMantineTheme|mergeThemeOverrides)$/.test(name)) continue;
    const call = new RegExp(`(?<![\\w$.])${as.replace(/\$/g, '\\$')}\\s*\\(`, 'g');
    for (const match of source.text.matchAll(call)) addTheme(reading.expression(match.index).value);
  }
  // What a provider is handed: `<MantineProvider theme={{ … }} cssVariablesResolver={resolver}>`.
  for (const tag of source.text.matchAll(/<(\w*Provider)\b/g)) {
    const end = tagEnd(source.text, tag.index + tag[0].length);
    const inside = source.text.slice(tag.index, end);
    let theme: Value | undefined;
    for (const attribute of inside.matchAll(/\b(theme|cssVariablesResolver)=\{/g)) {
      const at = tag.index + attribute.index + attribute[0].length;
      const { value } = reading.expression(at);
      if (attribute[1] === 'theme') {
        theme = value;
        addTheme(value);
      } else addResolver(value, theme ?? themes[0], at);
    }
  }
  for (const match of source.text.matchAll(RESOLVER)) {
    addResolver(reading.expression(match.index + match[0].length).value, themes[0], match.index);
  }
  return found;
}

/** The index just past the `>` that ends a JSX tag, skipping its `{…}` attributes. */
function tagEnd(text: string, index: number): number {
  for (; index < text.length; index++) {
    const char = text[index]!;
    if (char === '{') index = closing(text, index) - 1;
    else if (char === '"' || char === "'") index = stringEnd(text, index) - 1;
    else if (char === '>') return index + 1;
  }
  return text.length;
}

const SELECTORS = {
  all: ':root',
  light: ":root[data-mantine-color-scheme='light']",
  dark: ":root[data-mantine-color-scheme='dark']",
} as const;

/**
 * CSS for what a script's Mantine themes set, laid over its other CSS a line at a time, so a declaration is on the
 * line of the theme that sets it. A value that can't be read is an `@property`, which declares the name alone.
 */
export function withMantineCss(file: string, text: string, css: string, read: Reader): string {
  const declarations = mantineDeclarations(file, text, read);
  if (declarations.length === 0) return css;
  const lineOf = (offset: number) => text.slice(0, offset).split('\n').length - 1;
  const byLine = new Map<number, MantineDeclaration[]>();
  for (const declaration of declarations) {
    const line = lineOf(declaration.at);
    byLine.set(line, [...(byLine.get(line) ?? []), declaration]);
  }
  const lines = css.split('\n');
  // A script's CSS stops where its last template does.
  while (lines.length < text.split('\n').length) lines.push('');
  const extra: string[] = [];
  for (const [line, here] of [...byLine].sort(([a], [b]) => a - b)) {
    const rules = (['all', 'light', 'dark'] as const).flatMap((scheme) => {
      const known = here.filter((one) => one.scheme === scheme && one.value !== undefined);
      return known.length ? [`${SELECTORS[scheme]} { ${known.map(({ name, value }) => `${name}: ${value};`).join(' ')} }`] : [];
    });
    for (const { name } of here.filter(({ value }) => value === undefined)) rules.push(`@property ${name} {}`);
    const rule = rules.join(' ');
    // On its own line where that line has no CSS of its own, and after everything else where it has.
    if (line < lines.length && lines[line]!.trim() === '') lines[line] = rule;
    else extra.push(rule);
  }
  return [...lines, ...extra].join('\n');
}
