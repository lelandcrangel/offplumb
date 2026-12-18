import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { classesInPackages } from './packages.js';
import { withoutCss, type StyleDeclaration } from './styles.js';

/**
 * Which component styles can't apply anywhere: a rule whose class nothing in the project names, or a stylesheet
 * nothing imports or links. On projects it hadn't seen, readers judged findings in rules like these not worth
 * fixing, every time: in one app 17 of 43 findings were in styles no component used any more (accuracy/README.md).
 *
 * Only a project's own code can say a class isn't used. A library's classes are for the projects that use it, so a
 * stylesheet in a package that's published is never called unused, and nor is anything when the code can't be read.
 */

/** Code and markup, where a class is named. Stylesheets only say which other stylesheets they load. */
const CODE = new Set([
  '.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.mts', '.cts',
  '.html', '.htm', '.vue', '.svelte', '.astro', '.md', '.mdx', '.json',
  '.php', '.twig', '.hbs', '.handlebars', '.ejs', '.erb', '.liquid', '.njk', '.jinja', '.j2', '.heex', '.eex',
  '.cshtml', '.razor', '.py', '.rb', '.go', '.rs', '.java', '.kt', '.cs', '.dart', '.xml',
]);
const DATA = new Set(['.json', '.md', '.mdx', '.xml']);
const STYLESHEETS = new Set(['.css', '.scss', '.sass', '.less', '.styl', '.pcss', '.postcss']);
const SKIPPED = new Set([
  'node_modules', '.git', '__tests__', '__mocks__', 'dist', 'build', 'out', 'coverage', '.next', '.nuxt', '.svelte-kit', '.output', '.turbo',
  '.cache', '.vercel', '.netlify', 'vendor', 'target', '.venv', 'venv', '__pycache__', 'storybook-static',
]);
const LOCKFILES = /^(?:package-lock|npm-shrinkwrap|composer\.lock|yarn\.lock|pnpm-lock)\b/;
/** A test names a class to look for it, which doesn't put it on anything. */
const TESTS = /\.(?:test|spec)\.\w+$/;
const MAX_SIZE = 2 * 1024 * 1024;
/** More files than this is too big a repository to read on every check; then nothing is called unused. */
const MAX_FILES = 40_000;

/** What one file does with the CSS modules it imports. */
interface ModuleUse {
  /** Properties it reads off objects: `styles.card`, `styles['card-title']`, `const { card } = styles`. */
  keys: Set<string>;
  /** Text in quotes, which `styles[kind]` can pick a class by. */
  strings: Set<string>;
  /** It hands the module on whole (`classNames={classes}`, `export default styles`), so every class in it can be used. */
  whole: boolean;
}

interface Usage {
  /** Every word in the code, hyphens included: class names as markup and `className` write them. */
  words: Set<string>;
  /** Who imports each CSS module, by its full path, so its classes are looked for only where it's used. */
  importers: Map<string, ModuleUse[]>;
  /** Imports through an alias (`@/components/Card.module.css`), by the path after the alias: `components/Card.module.css`. */
  aliased: { tail: string; use: ModuleUse }[];
  /** Classes another CSS module takes: `composes: button from './base.module.css'`. */
  composed: Set<string>;
  /** Properties read off an object, which is how a CSS module's classes are used: `styles.card`, `styles['card-title']`. */
  keys: Set<string>;
  /** The start of class names put together as the code runs: `btn-${variant}`, `'icon-' + name`. */
  prefixes: string[];
  /** The names a build gives CSS modules' classes (`generateScopedName: 'fs-[name]-[local]'`), which a stylesheet can style. */
  scoped: RegExp[];
  /** Text in quotes, which `styles[kind]` can pick a CSS module's class by. */
  strings: Set<string>;
  /** CSS modules handed over whole, as `classNames={classes}`, so that every class in them is used. Lowercased file names. */
  whole: Set<string>;
  /** File names the code, markup and stylesheets mention, lowercased, to tell which stylesheets are loaded. */
  files: Set<string>;
  /** Stylesheets are named as the code runs (`${name}.css`) or by a pattern (`*.css`), so a name not written isn't unused. */
  builtNames: boolean;
}

/**
 * The folder to read for a stylesheet: its repository's, since a class can be used from another package in it.
 * Outside a repository, the folder of its package, or `root` when it has none.
 */
function repositoryOf(dir: string, root: string): string {
  let packageDir: string | undefined;
  for (let at = resolve(dir); ; at = dirname(at)) {
    if (existsSync(join(at, '.git'))) return at;
    if (!packageDir && existsSync(join(at, 'package.json'))) packageDir = at;
    if (dirname(at) === at) return packageDir ?? resolve(root);
  }
}

/** What one check has read, so checking a diff reads the code once, not again for the base. */
const remembered = new Map<string, Usage | undefined>();

/** Forgets what was read, so the next check sees the code as it is then. */
export function forgetUsage() {
  remembered.clear();
}

/** Reads what the project's code names. Undefined when there's no code to read, or too much. */
function usageIn(folder: string): Usage | undefined {
  if (!remembered.has(folder)) remembered.set(folder, readUsage(folder));
  return remembered.get(folder);
}

function readUsage(folder: string): Usage | undefined {
  const usage: Usage = { words: new Set(), importers: new Map(), aliased: [], composed: new Set(), keys: new Set(), prefixes: [], scoped: [], strings: new Set(), whole: new Set(), files: new Set(), builtNames: false };
  const prefixes = new Set<string>();
  let files = 0;
  let code = 0;
  const read = (path: string, extension: string) => {
    let text: string;
    try {
      if (statSync(path).size > MAX_SIZE) return;
      text = readFileSync(path, 'utf8');
    } catch {
      return;
    }
    for (const [name] of text.matchAll(/[\w.@-]+\.(?:css|pcss|postcss)\b/gi)) usage.files.add(basename(name).toLowerCase());
    // TypeScript's `declare module '*.css'` gives stylesheets a type; it doesn't load any, so its pattern doesn't count.
    const loads = text.replace(/\bdeclare\s+module\s+(['"`])[^'"`]*\1/g, '');
    if (/(?:\}|\*|['"`]\s*\+\s*\w+\s*\+\s*['"`])\.(?:module\.)?css\b/.test(loads)) usage.builtNames = true;
    if (STYLESHEETS.has(extension)) {
      // A CSS module can take another's classes: `composes: button from './base.module.css'`.
      for (const [, names] of text.matchAll(/composes\s*:\s*([^;}]+)/g)) {
        for (const [name] of names!.matchAll(/[A-Za-z_][\w-]*/g)) usage.composed.add(name);
      }
      return;
    }
    // Data and documentation don't show whether a project's markup can be read.
    if (!DATA.has(extension)) code++;
    let plain = withoutCss(path, text);
    // An example in a README's code shows how a class is meant to be used, not that it is.
    if (extension === '.md' || extension === '.mdx') plain = plain.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1/gm, '').replace(/`[^`\n]+`/g, '');
    for (const [word] of plain.matchAll(/[A-Za-z_][\w-]*/g)) usage.words.add(word);
    for (const [, key] of plain.matchAll(/\??\.([A-Za-z_$][\w$]*)/g)) usage.keys.add(key!);
    for (const [, , key] of plain.matchAll(/\[\s*(['"`])([\w-]+)\1\s*\]/g)) usage.keys.add(key!);
    // `const { card, title } = styles`
    for (const [, inside] of plain.matchAll(/\{([^{}]*)\}\s*=\s*[\w$.]+/g)) {
      for (const [name] of inside!.matchAll(/[A-Za-z_$][\w$]*/g)) usage.keys.add(name);
    }
    for (const [, , quoted] of plain.matchAll(/(['"`])([\w -]+)\1/g)) for (const word of quoted!.split(' ')) if (word) usage.strings.add(word);
    readModuleImports(path, plain, usage);
    // `import classes from './Input.module.css'`, then `classNames: classes` or `{...classes}`, where Mantine and others
    // take the classes by their keys, or `styles[variationName('tone', tone)]`, which can be any of them.
    for (const [, name, from] of plain.matchAll(/import\s+(\w+)\s+from\s+['"]([^'"]+\.module\.\w+)['"]/g)) {
      if (new RegExp(`(?<![\\w.$])${name}(?![\\w$.]|\\s*(?:\\?\\.|\\[\\s*['"\`]))`, 'g').test(plain.replace(/import\s+\w+\s+from/g, ''))) {
        usage.whole.add(basename(from!).toLowerCase());
      }
    }
    for (const [, , pattern] of plain.matchAll(/generateScopedName\s*:\s*(['"`])([^'"`]+)\1/g)) {
      const parts = pattern!.split(/\[[\w:]+\]/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      usage.scoped.push(new RegExp(`^${parts.join('[\\w-]+')}$`));
    }
    // A name built for an id, a key or a data attribute isn't a class (`id={`settings-${id}`}`), and nor is an id
    // selector's (`#settings-${id}`): OpenStroid's section ids hid 13 of its stylesheet's unused classes
    // (accuracy/README.md, unseen20).
    const classy = plain.replace(/(?<![\w-])(?:id|htmlFor|for|key|name|href|to|aria-[\w-]+|data-[\w-]+)\s*[=:]\s*\{?\s*`[^`]*`/g, '');
    for (const [, start] of classy.matchAll(/(?<![\w#-])([A-Za-z_][\w-]*[-_])\$\{/g)) prefixes.add(start!);
    for (const [, , start] of classy.matchAll(/(['"])([A-Za-z_][\w-]*[-_])\1\s*\+/g)) prefixes.add(start!);
  };
  const walk = (dir: string): boolean => {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return true;
    }
    for (const entry of entries) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIPPED.has(entry.name) && !walk(path)) return false;
      } else if (entry.isFile()) {
        const extension = extname(entry.name).toLowerCase();
        if (!CODE.has(extension) && !STYLESHEETS.has(extension)) continue;
        if (LOCKFILES.test(entry.name) || TESTS.test(entry.name)) continue;
        if (++files > MAX_FILES) return false;
        read(path, extension);
      }
    }
    return true;
  };
  if (!walk(folder) || code === 0) return undefined;
  usage.prefixes = [...prefixes];
  return usage;
}

/** What a file that imports CSS modules does with them, filed under each module it imports. */
function readModuleImports(path: string, plain: string, usage: Usage) {
  const imports = [...plain.matchAll(/(?:\b(import|export)\s+([^;'"]*?)\s*\bfrom|\brequire\(|\bimport\(?)\s*['"]([^'"]+\.module\.\w+)['"]/g)];
  if (!imports.length) return;
  const keys = new Set<string>();
  const strings = new Set<string>();
  for (const [, key] of plain.matchAll(/\??\.([A-Za-z_$][\w$]*)/g)) keys.add(key!);
  for (const [, , key] of plain.matchAll(/\[\s*(['"`])([\w-]+)\1\s*\]/g)) keys.add(key!);
  // `const { card, title } = styles`, and `import { card } from './Card.module.css'`.
  for (const [, inside] of plain.matchAll(/\{([^{}]*)\}\s*(?:=\s*[\w$.]+|from\b)/g)) {
    for (const [name] of inside!.matchAll(/[A-Za-z_$][\w$]*/g)) keys.add(name);
  }
  for (const [, , quoted] of plain.matchAll(/(['"`])([\w -]+)\1/g)) for (const word of quoted!.split(' ')) if (word) strings.add(word);
  const rest = plain.replace(/import\s+(?:\*\s+as\s+)?\w+\s+from/g, '');
  for (const [, keyword, what, specifier] of imports) {
    // Handed on whole: re-exported, or the object it's imported as used other than to read a class off it.
    const name = what?.match(/^(?:\*\s+as\s+)?([A-Za-z_$][\w$]*)/)?.[1];
    const whole =
      keyword === 'export' ||
      (!!name && new RegExp(`(?<![\\w.$])${name.replace(/\$/g, '\\$')}(?![\\w$.]|\\s*(?:\\?\\.|\\[\\s*['"\`]))`).test(rest));
    const use: ModuleUse = { keys, strings, whole };
    if (specifier!.startsWith('.')) {
      const target = resolve(dirname(path), specifier!);
      if (!usage.importers.has(target)) usage.importers.set(target, []);
      usage.importers.get(target)!.push(use);
    } else {
      // An alias's first part (`@`, `~`, `src`) stands for a folder; the rest is the path within it.
      const parts = specifier!.split('/');
      usage.aliased.push({ tail: parts.length > 1 ? parts.slice(1).join('/') : specifier!, use });
    }
  }
}

/** The class names a selector needs on some element, leaving out what's inside `:not()`, `:is()` and the like. */
export function classesIn(selector: string): string[] {
  let plain = selector.replace(/"[^"]*"|'[^']*'/g, '').replace(/\[[^\]]*\]/g, '');
  for (let before = ''; before !== plain; ) {
    before = plain;
    plain = plain.replace(/:{1,2}[\w-]+\([^()]*\)/g, '');
  }
  return [...plain.matchAll(/\.(-?[A-Za-z_][\w-]*)(?![\w\\-])/g)].map((match) => match[1]!);
}

/** Splits a selector list at its top-level commas. */
function selectorList(selector: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < selector.length; index++) {
    const char = selector[index];
    if (char === '(' || char === '[') depth++;
    else if (char === ')' || char === ']') depth--;
    else if (char === ',' && depth === 0) {
      parts.push(selector.slice(start, index));
      start = index + 1;
    }
  }
  parts.push(selector.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

/**
 * A component library's own classes, which it puts together as it runs: Mantine's `mantine-Spotlight-actionsGroup`,
 * MUI's `MuiButton-root`. A capital at the start of a part is how they write them, and a project's own classes don't.
 */
const FROM_A_LIBRARY = /(?:^|[-_])[A-Z]/;

const camel = (name: string) => name.replace(/[-_]+([a-z0-9])/g, (_, letter: string) => letter.toUpperCase());
const isModule = (file: string) => /\.module\.[\w]+$/.test(file);

/**
 * What the nearest package.json above the file says it is: a package that's published, whose classes and stylesheets
 * are for others, or a project's own. Undefined when there's none to say, as in a checkout of only some folders.
 */
function packageKind(file: string, top: string): 'published' | 'own' | undefined {
  for (let dir = dirname(file); ; dir = dirname(dir)) {
    const path = join(dir, 'package.json');
    if (existsSync(path)) {
      try {
        const manifest = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
        if (manifest.private === true) return 'own';
        const fields = ['exports', 'module', 'style', 'types', 'typings', 'publishConfig', 'files'];
        return fields.some((field) => field in manifest) ? 'published' : 'own';
      } catch {
        return undefined;
      }
    }
    if (dir === top || dirname(dir) === dir) return undefined;
  }
}

/** Why a declaration can't apply, keyed by `file:line`. */
export type Unused = Map<string, string>;

export const unusedKey = (file: string, line: number) => `${file}:${line}`;

/**
 * The declarations that can't apply anywhere, with why. `loaded` is the stylesheets the config loads itself (its
 * `css`), which are in use whatever the code says.
 */
export function unusedStyles(declarations: StyleDeclaration[], root: string, loaded: Iterable<string> = []): Unused {
  const unused: Unused = new Map();
  if (!existsSync(resolve(root))) return unused;
  const given = new Set([...loaded].map((path) => resolve(path)));

  const folders = new Map<string, string>();
  const folderOf = (file: string) => {
    const dir = dirname(file);
    if (!folders.has(dir)) folders.set(dir, repositoryOf(dir, root));
    return folders.get(dir)!;
  };
  const kinds = new Map<string, ReturnType<typeof packageKind>>();
  const kindOf = (file: string) => {
    if (!kinds.has(file)) kinds.set(file, packageKind(file, folderOf(file)));
    return kinds.get(file);
  };
  const isPublished = (file: string) => kindOf(file) === 'published';

  // Each stylesheet is judged on its own repository's code, if that can be read.
  const ours = declarations.filter((declaration) => !isPublished(declaration.file) && usageIn(folderOf(declaration.file)));
  const usageOf = (file: string) => usageIn(folderOf(file))!;
  const inCode = (name: string, file: string) => {
    const usage = usageOf(file);
    if (FROM_A_LIBRARY.test(name) || usage.prefixes.some((start) => name.startsWith(start))) return true;
    if (usage.scoped.some((pattern) => pattern.test(name))) return true;
    if (!isModule(file)) return usage.words.has(name);
    if (usage.composed.has(name)) return true;
    // A module's classes are looked for in the files that import it, where the code can tell which ones.
    const path = resolve(file);
    // An alias's path is written with `/`, and Windows paths have `\`.
    const slashed = path.replaceAll('\\', '/');
    const users = [...(usage.importers.get(path) ?? []), ...usage.aliased.filter(({ tail }) => slashed.endsWith(`/${tail}`)).map(({ use }) => use)];
    if (users.length) return users.some((use) => use.whole || use.keys.has(name) || use.keys.has(camel(name)) || use.strings.has(name));
    return usage.whole.has(basename(file).toLowerCase()) || usage.keys.has(name) || usage.keys.has(camel(name)) || usage.strings.has(name);
  };

  // What the code doesn't name, before asking the packages, which is slower. Each stylesheet asks the packages its own
  // folder's package.json depends on: in a repository of several, the root may have none.
  const classesOf = new Map<string, Set<string>>();
  const candidates = new Map<string, Set<string>>();
  for (const { file, within } of ours) {
    if (!classesOf.has(file)) classesOf.set(file, new Set());
    for (const selector of within.flatMap(selectorList)) {
      for (const name of classesIn(selector)) {
        classesOf.get(file)!.add(name);
        if (isModule(file) || inCode(name, file)) continue;
        const from = dirname(file);
        if (!candidates.has(from)) candidates.set(from, new Set());
        candidates.get(from)!.add(name);
      }
    }
  }
  const fromPackages = new Map([...candidates].map(([from, names]) => [from, classesInPackages(from, names)]));
  const isUsed = (name: string, file: string) => inCode(name, file) || !!fromPackages.get(dirname(file))?.has(name);
  // A stylesheet none of whose classes the code names is used from somewhere that wasn't read: another repository,
  // or files a partial checkout left out. Then nothing in it is called unused.
  const seen = new Set([...classesOf].filter(([file, names]) => [...names].some((name) => isUsed(name, file))).map(([file]) => file));

  for (const declaration of ours) {
    const { file, line, within } = declaration;
    const usage = usageOf(file);
    const name = basename(file);
    // Only a project's own package says its stylesheets are loaded by its own code.
    const own = kindOf(file) === 'own';
    if (own && extname(file) === '.css' && !given.has(resolve(file)) && !usage.builtNames && !usage.files.has(name.toLowerCase())) {
      unused.set(unusedKey(file, line), `Nothing in the project imports or links ${name}, so this rule doesn't apply anywhere`);
      continue;
    }
    if (!seen.has(file)) continue;
    for (const rule of within) {
      const missing = selectorList(rule).map((selector) => classesIn(selector).find((one) => !isUsed(one, file)));
      // A rule applies if any of its selectors can.
      if (missing.length && missing.every(Boolean)) {
        unused.set(unusedKey(file, line), `Nothing in the project uses \`.${missing[0]}\`, so this rule doesn't apply anywhere`);
        break;
      }
    }
  }
  return unused;
}
