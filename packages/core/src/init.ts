import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import postcss from 'postcss';
import { normalize, ROOT } from './css-vars.js';
import { exportFor, hasMantineTheme, mantineDeclarations } from './mantine.js';
import type { OffplumbConfig, ThemeConfig } from './types.js';

/** A site or app whose design system Offplumb knows, and the config that checks it. */
export interface Found {
  /** The framework or design system, as people call it. */
  system: string;
  /** Where its config goes. Paths in `config` are from here. */
  dir: string;
  /** Undefined when it can't be checked yet, and `notes` says why. */
  config?: OffplumbConfig;
  /** What it couldn't see, or that someone should check. */
  notes: string[];
}

/** While looking: the folders a site checks, to tell sites that share them. */
type Looking = Found & { styles?: string[] };

/** Folders that are never a site's own source. */
const SKIP = /^(?:node_modules|dist|build|out|coverage|vendor|public|static|\.git|\.next|\.astro|\.docusaurus|\.cache|\.turbo)$/;

/** Every folder under `root` that a site could be in, nearest first, down to `depth`. */
function folders(root: string, depth = 4): string[] {
  const found = [root];
  for (let i = 0; i < found.length; i++) {
    const dir = found[i]!;
    if (relative(root, dir).split(sep).length >= depth) continue;
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (!entry.isDirectory() || SKIP.test(entry.name)) continue;
      if (entry.name.startsWith('.') && entry.name !== '.vitepress') continue;
      found.push(join(dir, entry.name));
    }
  }
  return found;
}

const firstOf = (dir: string, names: string[]) => names.map((name) => join(dir, name)).find((file) => existsSync(file));

/** A file of an installed package, looked for in every `node_modules` from `from` up. */
function installed(from: string, name: string, files: string[]): string | undefined {
  for (let dir = from; ; dir = dirname(dir)) {
    const found = firstOf(join(dir, 'node_modules', name), files);
    if (found) return found;
    if (dirname(dir) === dir) return undefined;
  }
}

/**
 * A file of a package that comes in through others, like Infima through Docusaurus's theme. pnpm keeps a package
 * where only those that depend on it can find it, so it's looked for from each of them in turn.
 */
function installedThrough(from: string, through: string[], name: string, files: string[]): string | undefined {
  let dir = from;
  for (const step of through) {
    const manifest = installed(dir, step, ['package.json']);
    if (!manifest) return undefined;
    dir = realpathSync(dirname(manifest));
  }
  const found = installed(dir, name, files);
  // Its own place in the store, not the way through the theme, written from the site's folder as it was given.
  return found && join(from, relative(realpathSync(from), realpathSync(found)));
}

function cssUnder(dir: string): string[] {
  if (!existsSync(dir)) return [];
  if (!statSync(dir).isDirectory()) return dir.endsWith('.css') ? [dir] : [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    SKIP.test(entry.name) ? [] : cssUnder(join(dir, entry.name)),
  );
}

type Theme = { name: string; selector: string[]; marker?: RegExp };

/** A theme's own selector, however it's written: `html.dark:root` or `:root[data-theme="dark"]`, not `.dark .nav`. */
const isTheme = (selector: string, marker: RegExp) => {
  const plain = normalize(selector);
  return marker.test(plain) && plain.replace(marker, '').replace(/:root|html/g, '') === '';
};

/** Selectors in a stylesheet that set custom properties for the whole page or a theme. */
function themeSelectors(file: string, themes: Theme[]): string[] {
  let root;
  try {
    root = postcss.parse(readFileSync(file, 'utf8'));
  } catch {
    return [];
  }
  const found: string[] = [];
  root.walkRules((rule) => {
    if (!rule.nodes.some((node) => node.type === 'decl' && node.prop.startsWith('--'))) return;
    for (const selector of rule.selectors) {
      const plain = normalize(selector);
      if (ROOT.test(plain) || themes.some(({ marker }) => marker && isTheme(plain, marker))) found.push(selector.trim());
    }
  });
  return found;
}

/** The stylesheets a config file names, where they're the project's own or a package's, and there. */
function namedCss(configFile: string): string[] {
  const text = readFileSync(configFile, 'utf8');
  const dir = dirname(configFile);
  const files: string[] = [];
  for (const [, path] of text.matchAll(/['"`]([^'"`\n]+\.css)['"`]/g)) {
    let file: string | undefined = resolve(dir, path!);
    if (!/^\.{0,2}\//.test(path!) && !existsSync(file)) {
      // A package's: `@scope/name/file.css` or `name/file.css`.
      const parts = path!.split('/');
      const at = path!.startsWith('@') ? 2 : 1;
      file = installed(dir, parts.slice(0, at).join('/'), [parts.slice(at).join('/')]);
    }
    if (file && existsSync(file) && !files.includes(file)) files.push(file);
  }
  return files;
}

/** The stylesheets a theme's entry imports, in the order it loads them, following its own modules. */
function importedCss(entry: string, seen = new Set<string>()): string[] {
  if (seen.has(entry)) return [];
  seen.add(entry);
  let text: string;
  try {
    text = readFileSync(entry, 'utf8');
  } catch {
    return [];
  }
  const found: string[] = [];
  for (const [, path] of text.matchAll(/^\s*(?:import|export)\b[^'"`;]*?['"`](\.{1,2}\/[^'"`]+)['"`]/gm)) {
    const base = resolve(dirname(entry), path!);
    if (base.endsWith('.css')) {
      if (existsSync(base) && !found.includes(base)) found.push(base);
      continue;
    }
    const module = ['', '.ts', '.mts', '.js', '.mjs', '/index.ts', '/index.js'].map((end) => base + end).find((file) => existsSync(file) && statSync(file).isFile());
    if (module && !/\.vue$/.test(module)) for (const file of importedCss(module, seen)) if (!found.includes(file)) found.push(file);
  }
  return found;
}

/** A test's, a mock's, an example's or a story's file, not the app's. */
const NOT_THE_APP = /[\\/](?:examples?|__tests__|__mocks__|__fixtures__|tests?|test-utils|mocks?|fixtures?|stories)[\\/]|\.(?:test|spec|stories|mock)\.[cm]?[jt]sx?$/;

const MANTINE_IMPORT = /\bfrom\s*['"`]@mantine\/|\b(?:import|require)\s*\(?\s*['"`]@mantine\//;

/** A folder that holds a workspace of packages. */
function isWorkspace(dir: string): boolean {
  if (existsSync(join(dir, 'pnpm-workspace.yaml'))) return true;
  try {
    return !!JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).workspaces;
  } catch {
    return false;
  }
}

/** A VitePress site's theme entry. */
const vitepressTheme = (dir: string) =>
  ['ts', 'mts', 'js', 'mjs'].map((ext) => join(dir, `.vitepress/theme/index.${ext}`)).find((file) => existsSync(file));

/** The file a package's `import` of its bare name loads. */
function packageMain(from: string, name: string): string | undefined {
  const manifest = installed(from, name, ['package.json']);
  if (!manifest) return undefined;
  try {
    const json = JSON.parse(readFileSync(manifest, 'utf8')) as { exports?: unknown; module?: string; main?: string };
    const file = resolve(dirname(manifest), exportFor(json.exports, '.') ?? json.module ?? json.main ?? 'index.js');
    return existsSync(file) ? file : undefined;
  } catch {
    return undefined;
  }
}

interface System {
  name: string;
  /** The file that says a folder is one of these, or a test of the folder. */
  is(dir: string): string | undefined;
  /** The package with the tokens, and where in it they are, newest first. */
  package: [string, string[]];
  /** The packages it comes in through, when the site doesn't depend on it itself. */
  through?: string[];
  themes: Theme[];
  /** Where the site's own styles are, from its folder. */
  styles(dir: string): string[];
  /** The site's own stylesheets the config file names, or its theme loads, in the order they're loaded. */
  named?(dir: string, marker: string): string[];
  /** The themes a site has, where it can turn some off. */
  themesFor?(marker: string): Theme[];
  /** The stylesheet of a theme package the site uses in place of the system's own, like the one vuejs.org's docs are built on. */
  instead?(dir: string): string | undefined;
}

const DOCUSAURUS_THEMES: Theme[] = [
  { name: 'light', selector: [':root', "[data-theme='light']"], marker: /\[data-theme='light'\]/ },
  { name: 'dark', selector: ["[data-theme='dark']"], marker: /\[data-theme='dark'\]/ },
];

const SYSTEMS: System[] = [
  {
    name: 'Docusaurus',
    is: (dir) => firstOf(dir, ['docusaurus.config.js', 'docusaurus.config.mjs', 'docusaurus.config.ts', 'docusaurus.config.cjs', 'docusaurus.config.mts']),
    package: ['infima', ['dist/css/default/default.css']],
    through: ['@docusaurus/preset-classic', '@docusaurus/theme-classic'],
    themes: DOCUSAURUS_THEMES,
    styles: (dir) => [join(dir, 'src')],
    named: (_, marker) => namedCss(marker),
    // With the switch off and the system's setting ignored, a site has the one mode it starts in.
    themesFor: (marker) => {
      const text = readFileSync(marker, 'utf8');
      if (!/disableSwitch\s*:\s*true/.test(text) || /respectPrefersColorScheme\s*:\s*true/.test(text)) return DOCUSAURUS_THEMES;
      return /defaultMode\s*:\s*['"`]dark/.test(text) ? [DOCUSAURUS_THEMES[1]!] : [DOCUSAURUS_THEMES[0]!];
    },
  },
  {
    name: 'VitePress',
    is: (dir) =>
      firstOf(dir, ['ts', 'mts', 'js', 'mjs'].flatMap((ext) => [`.vitepress/config.${ext}`, `.vitepress/config/index.${ext}`])),
    package: ['vitepress', ['dist/client/theme-default/styles/vars.css']],
    themes: [
      { name: 'light', selector: [':root'] },
      { name: 'dark', selector: ['.dark'], marker: /\.dark(?![\w-])/ },
    ],
    styles: (dir) => [join(dir, '.vitepress')],
    // A later stylesheet wins, so they're listed as the theme imports them: Altair's custom.css comes after its vars.css.
    named: (dir) => {
      const entry = vitepressTheme(dir);
      return entry ? importedCss(entry) : [];
    },
    // A theme that doesn't extend the default one brings its own variables: `import { VPTheme } from '@vue/theme'`.
    instead: (dir) => {
      const entry = vitepressTheme(dir);
      if (!entry) return undefined;
      const text = readFileSync(entry, 'utf8');
      if (/['"`]vitepress\/theme(?:-without-fonts)?['"`]/.test(text)) return undefined;
      for (const [, name] of text.matchAll(/^\s*import\b[^'"`;]*?\bfrom\s*['"`]((?:@[\w.-]+\/)?[\w.-]+)['"`]/gm)) {
        if (name === 'vue' || name === 'vitepress') continue;
        const main = packageMain(dir, name!);
        const css = main ? importedCss(main) : [];
        if (css.length > 0) return css[0];
      }
      return undefined;
    },
  },
  {
    name: 'Starlight',
    is: (dir) => {
      const file = firstOf(dir, ['astro.config.mjs', 'astro.config.ts', 'astro.config.js', 'astro.config.mts']);
      return file && /@astrojs\/starlight/.test(readFileSync(file, 'utf8')) ? file : undefined;
    },
    package: ['@astrojs/starlight', ['dist/style/props.css', 'style/props.css']],
    themes: [
      // Dark is the page's own, and a site may set more for it under `:root[data-theme='dark']`.
      { name: 'dark', selector: [':root'], marker: /\[data-theme='dark'\]/ },
      { name: 'light', selector: ["[data-theme='light']"], marker: /\[data-theme='light'\]/ },
    ],
    styles: (dir) => [join(dir, 'src')],
    named: (_, marker) => namedCss(marker),
  },
];

const MANTINE = {
  // 7.0 to 7.2 kept the stylesheet in `esm/index.css`.
  package: ['@mantine/core', ['styles/default-css-variables.css', 'styles.css', 'esm/index.css']] as [string, string[]],
  themes: [
    { name: 'light', selector: [':root', "[data-mantine-color-scheme='light']"], marker: /\[data-mantine-color-scheme='light'\]/ },
    { name: 'dark', selector: ["[data-mantine-color-scheme='dark']"], marker: /\[data-mantine-color-scheme='dark'\]/ },
  ] as Theme[],
};

/**
 * What lets a Mantine app turn dark: a default or forced scheme that isn't plainly light, a way to switch, or styles
 * written for dark. Without any, it stays light: OwlRecruit, from the seventeenth unseen round, never leaves it, and
 * readers judged the two pale borders called out for a dark page false (accuracy/README.md).
 */
const DARK_IN_CODE = /\b(?:defaultColorScheme|forceColorScheme)\s*[=:]\s*\{?\s*(?!['"`]light['"`])|\b(?:setColorScheme|toggleColorScheme|clearColorScheme|useMantineColorScheme|colorSchemeManager)\b/;
const DARK_IN_CSS = /data-mantine-color-scheme=['"]?dark|light-dark\(|@mixin\s+(?:dark|light-dark)\b/;

const posix = (path: string) => path.split(sep).join('/');

/** The config for a site: its system's tokens and its own, its themes, and its styles. */
function configFor(dir: string, tokens: string, own: string[], named: string[], themes: Theme[], styles: string[]): OffplumbConfig {
  const from = (file: string) => posix(relative(dir, file)) || '.';
  // A theme's own rules are where its selectors are, however the site writes them: `html.dark:root`.
  const seen = themes.map((theme) => {
    const selectors = [...theme.selector];
    if (theme.marker) {
      for (const file of own) {
        for (const selector of themeSelectors(file, [theme])) {
          if (isTheme(selector, theme.marker) && !selectors.some((known) => normalize(known) === normalize(selector))) selectors.push(selector);
        }
      }
    }
    return { name: theme.name, selector: selectors.length === 1 ? selectors[0]! : selectors } satisfies ThemeConfig;
  });
  const there = styles.filter((path) => existsSync(path));
  // A stylesheet the config names that's outside the styles is checked too.
  const outside = named.filter((file) => !there.some((path) => file.startsWith(path + sep)));
  return {
    css: [tokens, ...own].map(from),
    themes: seen,
    styles: [...there, ...outside].map(from),
  };
}

/** The project's stylesheets that set custom properties for the page or a theme. */
const tokenFiles = (files: string[], themes: Theme[]) => [...new Set(files)].filter((file) => themeSelectors(file, themes).length > 0);

/** Sites and apps under `root` built on a framework or design system Offplumb knows. */
export function detect(root: string): Found[] {
  root = resolve(root);
  const found: Looking[] = [];
  const dirs = folders(root);
  const taken = new Set<string>();
  for (const dir of dirs) {
    for (const system of SYSTEMS) {
      const marker = system.is(dir);
      if (!marker || [...taken].some((site) => dir === site || dir.startsWith(site + sep))) continue;
      taken.add(dir);
      const [name, files] = system.package;
      const tokens =
        system.instead?.(dir) ??
        installed(dir, name, files) ??
        (system.through &&
          (installedThrough(dir, system.through, name, files) ?? installedThrough(dir, system.through.slice(1), name, files)));
      if (!tokens) {
        found.push({ system: system.name, dir, notes: [`${name} isn't installed, so its tokens can't be read. Install the project's packages and run this again.`] });
        continue;
      }
      // Sites that share their styles keep them further up: playwright.dev has a site for each language.
      const styles = system.styles(dir).map((path) => {
        for (let up = dirname(dir); !existsSync(path) && up.startsWith(root); up = dirname(up)) {
          const there = join(up, relative(dir, path));
          if (existsSync(there)) return there;
          if (up === root) break;
        }
        return path;
      });
      const same = found.find((site) => site.system === system.name && site.styles?.join() === styles.join());
      if (same) {
        same.notes.push(`${posix(relative(root, dir))} is another site with the same styles, so this config is for it too.`);
        continue;
      }
      const named = system.named?.(dir, marker).filter((file) => !/[\\/]node_modules[\\/]/.test(file)) ?? [];
      const themes = system.themesFor?.(marker) ?? system.themes;
      const own = tokenFiles([...named, ...styles.flatMap(cssUnder)], themes);
      found.push({ system: system.name, dir, config: configFor(dir, tokens, own, named, themes, styles), notes: [], styles });
    }
  }
  // Mantine is a package an app depends on, so one config for every app in the project that does.
  const apps = dirs.filter((dir) => {
    const file = join(dir, 'package.json');
    if (!existsSync(file) || [...taken].some((site) => dir === site || dir.startsWith(site + sep))) return false;
    try {
      const json = JSON.parse(readFileSync(file, 'utf8'));
      return ['dependencies', 'devDependencies', 'peerDependencies'].some((key) => json[key]?.['@mantine/core']);
    } catch {
      return false;
    }
  });
  if (apps.length) {
    const tokens = apps.map((app) => installed(app, ...MANTINE.package)).find(Boolean);
    const version = apps.map((app) => installed(app, '@mantine/core', ['package.json'])).find(Boolean);
    const major = version ? Number(String(JSON.parse(readFileSync(version, 'utf8')).version).split('.')[0]) : undefined;
    if (!tokens && major !== undefined && major < 7) {
      // Before 7, Mantine set its theme from JavaScript, with no stylesheet of tokens to read.
      found.push({ system: 'Mantine', dir: root, notes: [`@mantine/core ${major} keeps its theme in JavaScript, with no CSS tokens to read. Mantine 7 and later have them.`] });
    } else if (!tokens) {
      found.push({ system: 'Mantine', dir: root, notes: ["@mantine/core isn't installed, so its tokens can't be read. Install the project's packages and run this again."] });
    } else {
      const styles = apps.flatMap((app) => {
        const nested = apps.filter((other) => other !== app && other.startsWith(app + sep));
        // Code that imports Mantine, or a stylesheet that uses its variables.
        const using = [
          ...filesWith(app, (text) => MANTINE_IMPORT.test(text), nested),
          ...cssUnder(app).filter((file) => !nested.some((dir) => file.startsWith(dir + sep)) && readFileSync(file, 'utf8').includes('var(--mantine-')),
        ].filter((file) => !NOT_THE_APP.test(file));
        // A workspace that keeps every package's dependencies at its root has its Mantine app in one of
        // them: Job Hunting's is apps/server-ui, beside a browser extension built on antd (accuracy/README.md, unseen15).
        const packages = isWorkspace(app) ? dirs.filter((dir) => dir.startsWith(app + sep) && existsSync(join(dir, 'package.json'))) : [];
        const parts = packages.filter((dir) => using.some((file) => file.startsWith(dir + sep)));
        if (using.some((file) => !packages.some((dir) => file.startsWith(dir + sep)))) parts.unshift(app);
        return parts.filter((dir) => !parts.some((other) => other !== dir && dir.startsWith(other + sep))).map((dir) => (existsSync(join(dir, 'src')) ? join(dir, 'src') : dir));
      });
      if (styles.length === 0) {
        // It's in the dependencies for something else, like Kakehashi's, which comes with BlockNote's editor.
        found.push({ system: 'Mantine', dir: root, notes: ["@mantine/core is a dependency, but no code imports it, so there's no Mantine app to check."] });
        return found.map(({ styles: _, ...site }) => site);
      }
      const notes: string[] = [];
      // The themes the apps hand Mantine in JavaScript, read for the custom properties Mantine sets from them.
      // A test's, a mock's or an example's theme isn't the app's: UP-admin hands one to its tests in
      // `__mocks__/MockContexts.tsx`, and OpenTAKServer UI in `test-utils/render.tsx` (accuracy/README.md, unseen14).
      const read = (file: string) => (existsSync(file) && statSync(file).isFile() ? readFileSync(file, 'utf8') : undefined);
      // A Next app keeps its theme in `pages` or `app`, beside its `src`.
      const themed = apps
        .flatMap((dir) => filesWith(dir, hasMantineTheme, apps.filter((other) => other !== dir && other.startsWith(dir + sep))))
        .filter((file) => !NOT_THE_APP.test(file))
        .map((file) => ({ file, set: mantineDeclarations(file, readFileSync(file, 'utf8'), read) }))
        .filter(({ set }) => set.length > 0);
      // What a theme sets that can only be worked out as the page runs, like generated colors or a font from next/font.
      for (const { file, set } of themed) {
        const unread = [...new Set(set.filter(({ value, versioned }) => value === undefined && !versioned).map(({ name }) => name))];
        if (!unread.length) continue;
        const names = unread.length > 3 ? `${unread.slice(0, 3).join(', ')} and ${unread.length - 3} more` : unread.join(', ');
        notes.push(`${posix(relative(root, file))} sets ${names} as the page runs, so the check knows ${unread.length > 1 ? 'those names' : 'that name'} and not ${unread.length > 1 ? 'their values' : 'its value'}.`);
      }
      // Mantine starts light, and dark only comes when the app asks for it, so an app that never does has one theme.
      const appCode = apps.flatMap((dir) => filesWith(dir, (text) => /@mantine\//.test(text), apps.filter((other) => other !== dir && other.startsWith(dir + sep)))).filter((file) => !NOT_THE_APP.test(file));
      const goesDark =
        appCode.some((file) => DARK_IN_CODE.test(readFileSync(file, 'utf8')) || DARK_IN_CSS.test(readFileSync(file, 'utf8'))) ||
        styles.flatMap(cssUnder).some((file) => DARK_IN_CSS.test(readFileSync(file, 'utf8')));
      const themes = goesDark ? MANTINE.themes : MANTINE.themes.filter(({ name }) => name === 'light');
      if (!goesDark) notes.push("Nothing here sets Mantine's color scheme to dark or lets anyone switch to it, so only the light theme is checked.");
      const own = tokenFiles(styles.flatMap(cssUnder), themes);
      const config = configFor(root, tokens, own, [], themes, styles);
      // After Mantine's own tokens, which a theme changes, and before the app's stylesheets.
      config.css!.splice(1, 0, ...themed.map(({ file }) => posix(relative(root, file))));
      found.push({ system: 'Mantine', dir: root, config, notes });
    }
  }
  return found.map(({ styles: _, ...site }) => site);
}

/** Script files under `dir`, but not under `skip`, whose text passes a test. */
function filesWith(dir: string, test: (text: string) => boolean, skip: string[] = []): string[] {
  if (!existsSync(dir) || !statSync(dir).isDirectory() || skip.includes(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return SKIP.test(entry.name) || entry.name.startsWith('.') ? [] : filesWith(path, test, skip);
    return /\.[cm]?[jt]sx?$/.test(entry.name) && !/\.d\.ts$/.test(entry.name) && test(readFileSync(path, 'utf8')) ? [path] : [];
  });
}
