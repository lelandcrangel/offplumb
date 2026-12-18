import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { CODE_FILES, STYLE_FILES, fileAt, follow, importsOf, isStylesheet, packageName, readJson, type App, type Target } from './reach.js';

/**
 * Code nothing renders: a component, a page or a stylesheet that nothing the app's page loads ever imports. A value
 * there doesn't show on any screen, so it isn't drift anyone sees, and the fix is deleting the file. In the twentieth
 * unseen round, readers judged 20 errors false for this alone: Zhizhi's pages that no route imports, with the
 * stylesheets only they load, and Qclaw's LoadingScreen and LogViewer, which nothing imports (accuracy/README.md).
 *
 * It's told only where it can be: a React app whose page is an HTML file that loads its code (Vite, Electron, Tauri) or
 * Create React App's `src/index`, followed through every import from there. An import that can't be followed, an
 * import whose path is put together as the code runs, or a framework that loads files by where they are (Next.js,
 * Remix, file-based routers, auto-imported components) leaves the whole app as rendered.
 */
const WHY = "Nothing the app's page loads imports this file, so it never renders: if it's left over, delete it instead";

/** Frameworks and plugins that load files by their place or name, not by import, so imports can't tell what renders. */
const LOADS_BY_PLACE =
  /^(?:next|gatsby|astro|nuxt|vike|waku|vitepress|vite-plugin-ssr|@remix-run\/.+|@react-router\/dev|@tanstack\/(?:react-)?(?:start|router-plugin|router-vite-plugin|router-cli)|vite-plugin-pages|vite-plugin-react-pages|@generouted\/.+|unplugin-auto-import|unplugin-vue-components|@docusaurus\/core|@crxjs\/vite-plugin|wxt|plasmo|expo-router|@angular\/core)$/;
const RENDERERS = ['react', 'preact', 'react-dom'];
/** Folders whose files are served as they are, so code can load one by its URL without importing it. */
const SERVED = new Set(['public', 'static']);
const SKIPPED = new Set(['node_modules', '.git', 'dist', 'build', 'out', 'coverage', '.next', '.turbo', '.cache', 'release', 'target', 'public', 'static']);
/** Storybook renders every story, so a component only a story uses still renders. */
const STORY = /\.stories\.[cm]?[jt]sx?$|\.story\.[cm]?[jt]sx?$/;
/** Following more files than this is too much to tell; then everything counts as rendered. */
const MAX_FOLLOWED = 20_000;

interface Bundle extends App {
  /** Every package the app or the workspace around it depends on, by name, with the version asked for. */
  deps: Map<string, string>;
}

/** The files among these that nothing the app's page loads ever imports, with why. */
export function unrendered(files: Iterable<string>): Map<string, string> {
  const found = new Map<string, string>();
  const reached = new Map<string, Set<string> | undefined>();
  for (const file of new Set([...files].map((one) => resolve(one)))) {
    if (/[\\/]node_modules[\\/]/.test(file)) continue;
    const extension = extname(file).toLowerCase();
    if (!CODE_FILES.includes(extension) && !STYLE_FILES.includes(extension)) continue;
    const pkg = packageOf(file);
    if (!pkg) continue;
    if (relative(pkg, file).split(/[\\/]/).some((part) => SERVED.has(part))) continue;
    if (!reached.has(pkg)) reached.set(pkg, reachedIn(pkg));
    const rendered = reached.get(pkg);
    if (rendered && !rendered.has(file)) found.set(file, WHY);
  }
  return found;
}

/** The folder of the nearest package.json above a file. */
function packageOf(file: string): string | undefined {
  for (let dir = dirname(file); ; dir = dirname(dir)) {
    try {
      if (statSync(join(dir, 'package.json')).isFile()) return dir;
    } catch {
      // None here.
    }
    if (dirname(dir) === dir) return undefined;
  }
}

/** Every file the app in this package renders, or undefined when that can't be told. */
function reachedIn(pkg: string): Set<string> | undefined {
  const bundle = bundleOf(pkg);
  if (!bundle) return undefined;
  const { entries, all } = entriesOf(pkg, bundle);
  if (!entries.length) return undefined;
  const seen = new Set<string>();
  const queue = [...entries];
  while (queue.length) {
    const file = queue.pop()!;
    if (seen.has(file)) continue;
    seen.add(file);
    if (seen.size > MAX_FOLLOWED) return undefined;
    const extension = extname(file).toLowerCase();
    const isHtml = extension === '.html';
    if (!CODE_FILES.includes(extension) && !isStylesheet(file) && !isHtml && extension !== '.mdx') continue;
    let text: string;
    try {
      text = readFileSync(file, 'utf8');
    } catch {
      return undefined;
    }
    if (isHtml) queue.push(...htmlLinks(file, text, pkg));
    if (!isStylesheet(file)) {
      const loose = looseLoads(file, text, all);
      if (loose === undefined) return undefined;
      queue.push(...loose);
    }
    for (const specifier of importsOf(file, text)) {
      const target = followIn(specifier, file, bundle);
      if (!target) continue;
      if ('unknown' in target) return undefined;
      if ('package' in target) continue;
      // `?raw` reads a file as text: code read that way doesn't run.
      if (/\?raw\b/.test(specifier) && !isStylesheet(target.file)) continue;
      queue.push(target.file);
    }
  }
  return seen;
}

/** The app in a package, if it renders with React and nothing loads its files by where they are. */
function bundleOf(pkg: string): Bundle | undefined {
  const deps = new Map<string, string>();
  for (let dir = pkg; ; dir = dirname(dir)) {
    const manifest = readJson(join(dir, 'package.json'));
    for (const field of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']) {
      for (const [name, version] of Object.entries((manifest?.[field] ?? {}) as Record<string, string>)) if (!deps.has(name)) deps.set(name, String(version));
    }
    if (dirname(dir) === dir) break;
  }
  if (!RENDERERS.some((name) => deps.has(name))) return undefined;
  if ([...deps.keys()].some((name) => LOADS_BY_PLACE.test(name))) return undefined;
  return { dir: pkg, pkg, aliases: aliasesOf(pkg), deps };
}

/** The paths TypeScript's configs and Vite's config give the app's imports. */
function aliasesOf(pkg: string): App['aliases'] {
  const aliases: App['aliases'] = [];
  const configs = new Set<string>();
  const readConfig = (path: string) => {
    if (configs.has(path)) return;
    configs.add(path);
    const config = readJson(path);
    if (!config) return;
    const options = (config.compilerOptions ?? {}) as { baseUrl?: string; paths?: Record<string, string[]> };
    const base = resolve(dirname(path), options.baseUrl ?? '.');
    for (const [pattern, targets] of Object.entries(options.paths ?? {})) {
      const [prefix, suffix = ''] = pattern.split('*');
      aliases.push({ prefix: prefix!, suffix, targets: targets.map((target) => resolve(base, target)) });
    }
    if (options.baseUrl) aliases.push({ prefix: '', suffix: '', targets: [join(base, '*')] });
    for (const reference of (config.references ?? []) as { path?: string }[]) {
      if (!reference.path) continue;
      const target = resolve(dirname(path), reference.path);
      readConfig(target.endsWith('.json') ? target : join(target, 'tsconfig.json'));
    }
    if (typeof config.extends === 'string' && config.extends.startsWith('.')) readConfig(resolve(dirname(path), config.extends));
  };
  for (const name of ['tsconfig.json', 'tsconfig.app.json', 'jsconfig.json']) readConfig(join(pkg, name));
  for (const name of listDir(pkg)) {
    if (!/^(?:vite|electron\.vite|vitest)\.config\.[cm]?[jt]s$/.test(name)) continue;
    let text: string;
    try {
      text = readFileSync(join(pkg, name), 'utf8');
    } catch {
      continue;
    }
    const add = (key: string, target: string) => {
      const path = target.startsWith('/') ? join(pkg, target) : resolve(pkg, target);
      aliases.push({ prefix: `${key}/`, suffix: '', targets: [join(path, '*')] });
    };
    // `'@': path.resolve(__dirname, './src')`, `'@': fileURLToPath(new URL('./src', import.meta.url))`, `'@': '/src'`,
    // and `{ find: '@', replacement: … }`.
    const target = String.raw`(?:(?:path\.)?(?:resolve|join)\(\s*(?:__dirname\s*,\s*|process\.cwd\(\)\s*,\s*)?|fileURLToPath\(\s*new\s+URL\(\s*)?['"](\.{0,2}\/[^'"]*|[\w-]+)['"]`;
    const keyed = new RegExp(String.raw`['"]?([@~#$][\w@~#$/-]*|[\w-]+)['"]?\s*:\s*` + target, 'g');
    const found = new RegExp(String.raw`find\s*:\s*['"]([^'"]+)['"]\s*,\s*replacement\s*:\s*` + target, 'g');
    for (const match of text.matchAll(keyed)) add(match[1]!, match[2]!);
    for (const match of text.matchAll(found)) add(match[1]!, match[2]!);
  }
  return aliases;
}

/** Where an import leads, with packages told by what the app depends on as well as by what's installed. */
function followIn(specifier: string, from: string, bundle: Bundle): Target {
  if (/^(?:virtual:|~icons\/|\/@)/.test(specifier)) return undefined;
  const path = specifier.replace(/[?#].*$/, '');
  if (path.startsWith('/')) {
    const file = fileAt(join(bundle.pkg, path));
    if (file) return { file };
  }
  // TypeScript written for ES modules names its own files as they'll be built: `./auth.js` is `auth.ts`.
  if (path.startsWith('.') && /\.[cm]?jsx?$/.test(path) && !fileAt(resolve(dirname(from), path))) {
    const file = fileAt(resolve(dirname(from), path.replace(/\.([cm]?)js(x?)$/, '.$1ts$2'))) ?? fileAt(resolve(dirname(from), path.replace(/\.[cm]?jsx?$/, '')));
    if (file) return { file };
  }
  // An alias that starts with `~` (`~/utils`), before `follow` reads the `~` as Sass's way of naming a package.
  for (const { prefix, suffix, targets } of bundle.aliases) {
    if (!prefix.startsWith('~') || !path.startsWith(prefix) || !path.endsWith(suffix)) continue;
    const middle = path.slice(prefix.length, path.length - suffix.length);
    for (const target of targets) {
      const file = fileAt(target.replace('*', middle));
      if (file) return { file };
    }
  }
  const target = follow(specifier, from, bundle);
  if (!target || !('unknown' in target) || /^[./]/.test(specifier)) return target;
  // A package the app depends on, installed or not. One of the project's own, linked from a folder, could be the app's
  // own code under another name, so it can't be told.
  const version = bundle.deps.get(packageName(specifier.replace(/^~/, '')));
  if (version !== undefined && !/^(?:file|link|portal):/.test(version)) return { package: specifier };
  return target;
}

/**
 * The app's entries: the code and stylesheets its HTML pages load, the files at the package's top (its configs, which
 * can name files a build loads), and its stories. Create React App has no HTML that loads code; its entry is `src/index`.
 */
function entriesOf(pkg: string, bundle: Bundle): { entries: string[]; all: string[] } {
  const all: string[] = [];
  const entries: string[] = [];
  let pages = 0;
  const walk = (dir: string) => {
    for (const name of listDir(dir)) {
      const path = join(dir, name);
      let stat;
      try {
        stat = statSync(path);
      } catch {
        continue;
      }
      if (stat.isDirectory()) {
        if (!SKIPPED.has(name) && !name.startsWith('.')) walk(path);
        else if (name === '.storybook') walk(path);
        continue;
      }
      all.push(path);
      if (extname(name).toLowerCase() === '.html') {
        let text = '';
        try {
          text = readFileSync(path, 'utf8');
        } catch {
          // Unreadable: it loads nothing that can be told.
        }
        const links = htmlLinks(path, text, pkg);
        if (links.some((link) => CODE_FILES.includes(extname(link).toLowerCase())) || /<script\b[^>]*type=["']module["'][^>]*>\s*\S/i.test(text)) pages++;
        entries.push(path);
      } else if (CODE_FILES.includes(extname(name).toLowerCase())) {
        if (STORY.test(name) || dir.endsWith(`${sep}.storybook`)) entries.push(path);
        // A config at the top can name a file the build loads (`additionalData: '@import "src/vars.scss"'`, an
        // extension's manifest, an SSR entry), so every file it names in quotes counts; its own imports are tools.
        else if (dir === pkg) entries.push(...namedIn(path, pkg));
      } else if (dir === pkg && extname(name).toLowerCase() === '.json' && name !== 'package-lock.json') {
        entries.push(...namedIn(path, pkg));
      }
    }
  };
  walk(pkg);
  if (!pages) {
    const index = bundle.deps.has('react-scripts') ? fileAt(join(pkg, 'src', 'index')) : undefined;
    if (!index) return { entries: [], all };
    entries.push(index);
  }
  return { entries, all };
}

/** What an HTML page loads: its scripts' and stylesheets' files, where they're in the project. */
function htmlLinks(file: string, text: string, pkg: string): string[] {
  const found: string[] = [];
  for (const [tag] of text.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
    const link = /\b(?:src|href)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1];
    if (!link || /^(?:[a-z]+:)?\/\//i.test(link) || /^(?:data|blob|mailto):/i.test(link)) continue;
    if (/^<link\b/i.test(tag) && !/\brel\s*=\s*["'][^"']*\b(?:stylesheet|modulepreload)\b/i.test(tag)) continue;
    const path = link.replace(/[?#].*$/, '');
    const candidates = path.startsWith('/') ? [join(dirname(file), path), join(pkg, path)] : [resolve(dirname(file), path)];
    const target = candidates.map(fileAt).find(Boolean);
    if (target) found.push(target);
  }
  return found;
}

/**
 * Files a script loads without a plain import: `import.meta.glob`, `require.context`, `new URL('./x', import.meta.url)`
 * and an `import()` whose path is put together as the code runs. A glob or a built path takes every file under the
 * folder its fixed start names; a path that starts with nothing fixed can't be told.
 */
function looseLoads(file: string, text: string, all: string[]): string[] | undefined {
  const plain = text.replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/[^\n]*/g, '$1');
  const found: string[] = [];
  const under = (start: string) => {
    const dir = resolve(dirname(file), start.includes('/') ? start.slice(0, start.lastIndexOf('/') + 1) : '.');
    found.push(...all.filter((path) => path.startsWith(dir + sep)));
  };
  for (const [, , pattern] of plain.matchAll(/import\.meta\.glob(?:Eager)?\s*(?:<[^>]*>)?\(\s*(?:\[\s*)?(['"`])([^'"`]+)\1/g)) {
    if (!pattern!.startsWith('.')) return undefined;
    under(pattern!.split('*')[0]!);
  }
  for (const [, , dir] of plain.matchAll(/require\.context\(\s*(['"`])([^'"`]+)\1/g)) under(`${dir}/`);
  for (const [, , path] of plain.matchAll(/new\s+URL\(\s*(['"`])([^'"`$]+)\1\s*,\s*import\.meta\.url/g)) {
    const target = fileAt(resolve(dirname(file), path!));
    if (target) found.push(target);
  }
  // `import(\`./pages/${name}\`)`, `import('./pages/' + name)`: a built path, which a bundler follows into the folder its
  // fixed start names. One that ends in data, not code or styles, loads no component. One with no fixed start (`import(url)`)
  // a bundler can't follow at all, so it loads nothing of the project's that its imports don't.
  for (const [, whole] of plain.matchAll(/(?<![\w.$])(?:import|require)\s*\(([^)]*)\)/g)) {
    const argument = whole!.trim();
    if (/^(['"])[^'"]*\1$/.test(argument)) continue;
    const fixed = /^`([^`$]*)`$/.exec(argument);
    if (fixed) {
      const target = fileAt(resolve(dirname(file), fixed[1]!));
      if (target) found.push(target);
      continue;
    }
    const start = /^(?:`([^`$]*)\$\{|(['"])([^'"]*)\2\s*\+)/.exec(argument);
    if (!start) continue;
    const prefix = start[1] ?? start[3]!;
    const ending = /(\.\w+)['"`]?\s*$/.exec(argument)?.[1]?.toLowerCase();
    if (ending && !CODE_FILES.includes(ending) && !STYLE_FILES.includes(ending)) continue;
    if (prefix.startsWith('.')) under(prefix);
    // A fixed start that isn't relative may be an alias for the project's own folder.
    else return undefined;
  }
  return found;
}

/** The project's files a config names in quotes. */
function namedIn(config: string, pkg: string): string[] {
  let text: string;
  try {
    text = readFileSync(config, 'utf8');
  } catch {
    return [];
  }
  const found: string[] = [];
  for (const [, quoted] of text.matchAll(/['"`]([^'"`\n$*]+)['"`]/g)) {
    // `@import "src/vars.scss"` inside a string names the file after the `@import`.
    for (const [path] of quoted!.matchAll(/(?:\.{0,2}\/)?[\w@.-]+(?:\/[\w@.-]+)+|\.{0,2}\/?[\w@-]+\.\w+/g)) {
      const target = fileAt(resolve(pkg, path.startsWith('/') ? `.${path}` : path));
      if (target && !/[\\/]node_modules[\\/]/.test(target)) found.push(target);
    }
  }
  return found;
}

function listDir(dir: string): string[] {
  try {
    return readdirSync(dir);
  } catch {
    return [];
  }
}

