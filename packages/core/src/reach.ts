import { lstatSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { builtinModules } from 'node:module';
import { basename, dirname, extname, join, resolve, sep } from 'node:path';

/**
 * Pages the system's tokens can't reach: an email template, written as HTML or with an email library's components, and an HTML page that loads no stylesheet and uses no
 * custom property. A value written there by hand isn't straying from the system, because the system isn't there to
 * use. On projects it hadn't seen, readers judged every finding in pages like these false: HydroNext's mail layout
 * and its stand-alone error page (accuracy/README.md, unseen12).
 */

/** Templates and pages written as HTML, where an email or a page of its own is. */
const PAGES = new Set(['.html', '.htm', '.njk', '.hbs', '.handlebars', '.ejs', '.jinja', '.jinja2', '.j2', '.twig', '.liquid', '.mustache', '.mjml']);
/** Code that can hold a template written in JSX. */
const SCRIPTS = new Set(['.tsx', '.jsx', '.ts', '.js', '.mjs', '.cjs']);
/**
 * An import from a library that renders email from components: React Email (`@react-email/components`), JSX Email and
 * MJML's React bindings. itskai.me's and the Registry's emails are written this way (accuracy/README.md, unseen14).
 */
const EMAIL_LIBRARY = /\bfrom\s*['"](?:@react-email\/[\w-]+|react-email|jsx-email|@jsx-email\/[\w-]+|(?:@[\w-]+\/)?mjml-react)['"]|\brequire\(\s*['"](?:@react-email\/[\w-]+|jsx-email|(?:@[\w-]+\/)?mjml-react)['"]/;
/** `mail.html`, `user_register_mail.html`, `emails/welcome.hbs`: a word of the path that says it's an email. */
const EMAIL = /(?:^|[/\\._-])e-?mails?(?=$|[/\\._-])|(?:^|[/\\._-])mails?(?=$|[/\\._-])/i;

/** Why a file's styles are outside the system's reach, or undefined when they aren't. */
export function outsideReach(file: string, text: string): string | undefined {
  const extension = extname(file).toLowerCase();
  if (SCRIPTS.has(extension)) {
    return EMAIL_LIBRARY.test(text) ? "This is an email template, and mail clients don't read custom properties, so no token can be used here" : undefined;
  }
  if (!PAGES.has(extension)) return undefined;
  // The file's name and its folder's, not the whole path, which may have a project called `mail` in it.
  const path = file.slice(0, file.length - extension.length).split(/[/\\]/).slice(-2).join('/');
  if (extension === '.mjml' || /<mj-(?:body|section)\b/.test(text) || EMAIL.test(path)) {
    return "This is an email template, and mail clients don't read custom properties, so no token can be used here";
  }
  const page = /<!doctype html|<html[\s>]/i.test(text);
  const loads = /<link\b[^>]*\bstylesheet\b|@import\b|\{%-?\s*(?:extends|include)\b|\{\{>/i.test(text);
  if (!page || loads) return undefined;
  if (!text.includes('var(--')) {
    return "This page loads no stylesheet and uses no custom property, so the system's tokens don't reach it";
  }
  if (ownPropertiesOnly(text)) {
    return "This page loads no stylesheet and declares every custom property it uses, so the system's tokens don't reach it";
  }
  return undefined;
}

/**
 * Whether every custom property the page reads is one it declares itself, like a splash screen with a `:root` of its
 * own (FitGirl Repacks Manager's `public/loading.html`, accuracy/README.md, unseen13). A script may set one too, so a
 * page that writes `setProperty` isn't taken as on its own.
 */
function ownPropertiesOnly(text: string): boolean {
  if (/\.setProperty\s*\(\s*['"`]--/.test(text)) return false;
  const declared = new Set([...text.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]));
  const used = [...text.matchAll(/var\(\s*(--[\w-]+)/g)].map((match) => match[1]);
  return used.length > 0 && used.every((name) => declared.has(name));
}

/** The files among these whose styles are outside the system's reach, with why. */
export function unreached(files: Iterable<string>): Map<string, string> {
  const found = new Map<string, string>();
  for (const file of new Set(files)) {
    const extension = extname(file).toLowerCase();
    if (!PAGES.has(extension) && !SCRIPTS.has(extension)) continue;
    let text: string;
    try {
      text = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    const why = outsideReach(file, text);
    if (why) found.set(file, why);
  }
  return found;
}

/**
 * A Next.js app router's route whose layouts never load the system's stylesheet. A layout wraps only the routes in
 * its folder, so a route group's layout that loads the system (`app/(admin)/layout.tsx` rendering a shell that
 * imports Mantine's CSS) leaves the routes beside it without its tokens: publa's public pages, from the sixteenth
 * unseen round, where readers judged the sizes there false because the frontend has its own theme.
 *
 * A file is out of reach only when it can be told: every layout and template from its folder up to `app/`, the file
 * itself, and every file in `app/` that imports it, have been followed through all they import, and none loads a
 * stylesheet the config reads or one from the system's package. An import that can't be followed counts as loading it.
 */
const ROUTE_WHY = "This is in a Next.js route whose layouts never load the system's stylesheet, so its tokens don't reach it";
/**
 * `app/global-error.tsx` takes the root layout's place when the root layout itself fails, and renders an `<html>` of its
 * own, so no layout wraps it. OwlRecruit's, from the seventeenth unseen round, writes plain sizes because it renders
 * outside Mantine's provider and stylesheet, and readers judged both found there false.
 */
const GLOBAL_ERROR_WHY = "This is Next.js's global error page, which takes the root layout's place and loads none of the system's stylesheet, so its tokens don't reach it";
const isGlobalError = (file: string, app: App) => dirname(file) === app.dir && /^global-error\.[cm]?[jt]sx?$/.test(basename(file));
export const CODE_FILES = ['.tsx', '.ts', '.jsx', '.js', '.mjs', '.cjs', '.mts', '.cts'];
export const STYLE_FILES = ['.css', '.scss', '.sass', '.less', '.pcss'];
const WRAPPERS = ['layout', 'template'];
/** Following more files than this from one place is too much to tell; then it counts as loading the system. */
const MAX_FOLLOWED = 4000;

export interface App {
  /** The `app` folder. */
  dir: string;
  /** The folder of the package it's in, whose node_modules and tsconfig paths resolve its imports. */
  pkg: string;
  aliases: { prefix: string; suffix: string; targets: string[] }[];
}

export const isStylesheet = (path: string) => STYLE_FILES.includes(extname(path).toLowerCase());
export const packageName = (specifier: string) => specifier.split('/').slice(0, specifier.startsWith('@') ? 2 : 1).join('/');

export function readJson(path: string): Record<string, unknown> | undefined {
  try {
    const text = readFileSync(path, 'utf8');
    // tsconfig allows comments and trailing commas; strings are kept whole, since `"@/*"` has a `/*` in it.
    const plain = text.replace(/("(?:[^"\\]|\\.)*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (match, string) => string ?? '');
    return JSON.parse(plain.replace(/,(\s*[}\]])/g, '$1')) as Record<string, unknown>;
  } catch {
    return undefined;
  }
}

/** The Next.js `app` folder a file is in, if its package depends on `next`. */
function appOf(file: string, apps: Map<string, App | undefined>): App | undefined {
  const parts = resolve(file).split(/[/\\]/);
  for (let index = parts.length - 2; index > 0; index--) {
    if (parts[index] !== 'app') continue;
    const dir = parts.slice(0, index + 1).join(sep);
    if (!apps.has(dir)) apps.set(dir, readApp(dir, parts.slice(0, parts[index - 1] === 'src' ? index - 1 : index).join(sep)));
    if (apps.get(dir)) return apps.get(dir);
  }
  return undefined;
}

function readApp(dir: string, pkg: string): App | undefined {
  const manifest = readJson(join(pkg, 'package.json'));
  if (!manifest) return undefined;
  const depends = ['dependencies', 'devDependencies'].some((field) => !!(manifest[field] as Record<string, string> | undefined)?.next);
  if (!depends) return undefined;
  const aliases: App['aliases'] = [];
  const config = readJson(join(pkg, 'tsconfig.json')) ?? readJson(join(pkg, 'jsconfig.json'));
  const options = (config?.compilerOptions ?? {}) as { baseUrl?: string; paths?: Record<string, string[]> };
  const base = resolve(pkg, options.baseUrl ?? '.');
  for (const [pattern, targets] of Object.entries(options.paths ?? {})) {
    const [prefix, suffix = ''] = pattern.split('*');
    aliases.push({ prefix: prefix!, suffix, targets: targets.map((target) => resolve(base, target)) });
  }
  if (options.baseUrl) aliases.push({ prefix: '', suffix: '', targets: [join(base, '*')] });
  return { dir, pkg, aliases };
}

/** The file a path names, trying the extensions and index files a bundler would, and Sass's partials. */
export function fileAt(path: string): string | undefined {
  const name = basename(path);
  const candidates = [path, ...[...CODE_FILES, ...STYLE_FILES].map((extension) => path + extension), join(dirname(path), `_${name}.scss`), join(dirname(path), `_${name}`)];
  candidates.push(...[...CODE_FILES, '.scss', '.css'].flatMap((extension) => [join(path, `index${extension}`), join(path, `_index${extension}`)]));
  const found = candidates.find((candidate) => {
    try {
      return statSync(candidate).isFile();
    } catch {
      return false;
    }
  });
  // An alias's target with `/` put into it (`C:\app\src\` and `system/tokens.css`) is the same file on Windows, but
  // not the same string as the stylesheet the config names, so every path is given in one form.
  return found && resolve(found);
}

/** What a file imports: code's `import`, `export … from`, `require()` and `import()`, and a stylesheet's `@import`, `@use` and `@forward`. */
export function importsOf(file: string, text: string): string[] {
  if (isStylesheet(file)) {
    return [...text.matchAll(/@(?:import|use|forward)\s+(?:url\(\s*)?['"]([^'"]+)['"]/g)].map((match) => match[1]!);
  }
  const plain = text.replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/[^\n]*/g, '$1');
  const found: string[] = [];
  for (const [, type, specifier] of plain.matchAll(/\b(?:import|export)\s+(type\s+)?(?:[^'"`;]*?\s+from\s+)?['"]([^'"\n]+)['"]/g)) if (!type) found.push(specifier!);
  for (const [, specifier] of plain.matchAll(/\b(?:require|import)\s*\(\s*['"]([^'"\n]+)['"]\s*\)/g)) found.push(specifier!);
  return found;
}

export type Target = { file: string } | { package: string } | { unknown: true } | undefined;

/** Where an import leads: a file of the project's, an installed package, or somewhere that can't be told. */
export function follow(specifier: string, from: string, app: App): Target {
  let spec = specifier.replace(/[?#].*$/, '');
  if (/^(?:node|sass|data|https?|virtual|bun):/.test(spec) || builtinModules.includes(spec)) return undefined;
  if (spec.startsWith('.') || spec.startsWith('/')) {
    const file = fileAt(resolve(dirname(from), spec));
    return file ? { file } : { unknown: true };
  }
  if (spec.startsWith('~')) spec = spec.slice(1);
  // A stylesheet's `@import 'theme'` is relative first, as Sass and CSS read it.
  const beside = isStylesheet(from) ? fileAt(resolve(dirname(from), spec)) : undefined;
  if (beside) return { file: beside };
  for (const { prefix, suffix, targets } of app.aliases) {
    if (!spec.startsWith(prefix) || !spec.endsWith(suffix) || (!prefix && !suffix && spec.includes('*'))) continue;
    const middle = spec.slice(prefix.length, spec.length - suffix.length);
    for (const target of targets) {
      const file = fileAt(target.replace('*', middle));
      if (file) return { file };
    }
  }
  // A package, if it's installed, and not one of the workspace's own, whose code is the project's too.
  const name = packageName(spec);
  for (let dir = dirname(from); ; dir = dirname(dir)) {
    const path = join(dir, 'node_modules', name);
    try {
      if (lstatSync(path).isSymbolicLink()) return { unknown: true };
      return { package: spec };
    } catch {
      // Not installed here.
    }
    if (dirname(dir) === dir) return { unknown: true };
  }
}

/** Whether anything a file loads, followed all the way, is the system's stylesheet, or might be. */
function loadsSystem(entry: string, app: App, system: { files: Set<string>; packages: Set<string> }, memo: Map<string, boolean>): boolean {
  if (memo.has(entry)) return memo.get(entry)!;
  const seen = new Set<string>();
  const queue = [entry];
  let loads = false;
  while (queue.length && !loads) {
    const file = queue.pop()!;
    if (seen.has(file)) continue;
    seen.add(file);
    if (system.files.has(file) || seen.size > MAX_FOLLOWED) {
      loads = true;
      break;
    }
    const extension = extname(file).toLowerCase();
    if (!CODE_FILES.includes(extension) && !isStylesheet(file)) continue;
    let text: string;
    try {
      text = readFileSync(file, 'utf8');
    } catch {
      loads = true;
      break;
    }
    for (const specifier of importsOf(file, text)) {
      const target = follow(specifier, file, app);
      if (!target) continue;
      if ('unknown' in target) loads = true;
      else if ('package' in target) loads ||= system.packages.has(packageName(target.package)) && isStylesheet(target.package);
      else queue.push(target.file);
      if (loads) break;
    }
  }
  memo.set(entry, loads);
  return loads;
}

/** Every code file in an `app` folder, by what it imports there, the other way around. */
function importersIn(app: App): Map<string, Set<string>> {
  const importers = new Map<string, Set<string>>();
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'node_modules') walk(path);
        continue;
      }
      if (!CODE_FILES.includes(extname(entry.name).toLowerCase())) continue;
      let text: string;
      try {
        text = readFileSync(path, 'utf8');
      } catch {
        continue;
      }
      for (const specifier of importsOf(path, text)) {
        const target = follow(specifier, path, app);
        if (!target || !('file' in target)) continue;
        if (!importers.has(target.file)) importers.set(target.file, new Set());
        importers.get(target.file)!.add(path);
      }
    }
  };
  walk(app.dir);
  return importers;
}

/** The layouts and templates that wrap a file's folder, from it up to `app/`. */
function wrappersOf(file: string, app: App): string[] {
  const found: string[] = [];
  for (let dir = dirname(file); ; dir = dirname(dir)) {
    for (const name of WRAPPERS) {
      const wrapper = fileAt(join(dir, name));
      if (wrapper && CODE_FILES.includes(extname(wrapper))) found.push(wrapper);
    }
    if (dir === app.dir || dirname(dir) === dir) return found;
  }
}

/**
 * The files among these in a Next.js route whose layouts never load the system's stylesheet, with why. `css` is what
 * the config reads the system's tokens from: its own files, and the packages under `node_modules` they're in.
 */
export function outsideRoutes(files: Iterable<string>, css: Iterable<string>): Map<string, string> {
  const found = new Map<string, string>();
  const system = { files: new Set<string>(), packages: new Set<string>() };
  for (const file of css) {
    const path = resolve(file);
    system.files.add(path);
    const inside = path.split(/[/\\]node_modules[/\\]/)[1];
    if (inside) system.packages.add(packageName(inside.replaceAll('\\', '/')));
  }
  // Without a package to name, only its files say what the system is, and none of those may be imported anywhere.
  if (system.files.size === 0) return found;
  const apps = new Map<string, App | undefined>();
  const importers = new Map<App, Map<string, Set<string>>>();
  const memo = new Map<string, boolean>();
  for (const file of new Set([...files].map((one) => resolve(one)))) {
    const app = appOf(file, apps);
    if (!app || !fileAt(file)) continue;
    if (!importers.has(app)) importers.set(app, importersIn(app));
    const by = importers.get(app)!;
    // The file, and everything in `app/` that brings it in, with the layouts around each.
    const users = new Set([file]);
    for (const user of users) for (const next of by.get(user) ?? []) users.add(next);
    const wraps = (user: string) => (isGlobalError(user, app) ? [] : wrappersOf(user, app));
    const entries = new Set([...users].flatMap((user) => [user, ...wraps(user)]));
    const global = [...users].some((user) => isGlobalError(user, app));
    if (wrappersOf(file, app).length === 0 && !global) continue;
    if (![...entries].some((entry) => loadsSystem(entry, app, system, memo))) found.set(file, global ? GLOBAL_ERROR_WHY : ROUTE_WHY);
  }
  return found;
}
