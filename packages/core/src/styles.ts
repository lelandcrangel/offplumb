import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { namesIn } from './css-vars.js';
import postcss, { type AtRule, type Container, type Document, type Rule } from 'postcss';

/** One declaration in a component's styles, wherever it was written. */
export interface StyleDeclaration {
  property: string;
  value: string;
  file: string;
  line: number;
  endLine: number;
  /** The at-rules around it, such as `media (prefers-reduced-motion: reduce)`. */
  context: string[];
  /** The selectors of the rule it's in. */
  selectors: string[];
  /** The rules it's in, the outermost first, as written. */
  within: string[];
  /** The rule only sets custom properties. */
  onlyCustom: boolean;
  /** The custom properties the rule sets. */
  sets: string[];
  /** Everything in the same rule, this included. */
  siblings: { property: string; value: string }[];
  /** For one in a JSX `style={{ … }}`, the object's other entries, this included. */
  inline?: { property: string; value: string }[];
  /** A comment tells a linter to let this be. */
  disabled: boolean;
}

export interface Styles {
  declarations: StyleDeclaration[];
  /** What the token files say about components, to tell what a theme changes. Not checked. */
  alongside: StyleDeclaration[];
  /** Custom properties declared or set anywhere in the files. */
  declared: Set<string>;
  /** The start of names that scripts finish as they run: `--avatar-size-${key}`. */
  prefixes: Set<string>;
  /** The start of names that scripts read that way, so that more of them are set than can be seen. */
  readPrefixes: Set<string>;
  /** Custom properties read with something to use when they aren't set. */
  optional: Set<string>;
  /** Scripts or markup were read too, so a name nothing sets really isn't set. */
  scripts: boolean;
  /** Custom properties that a package the project depends on declares or sets. */
  packaged?: Set<string>;
  /** Places that couldn't be read, so a clean result isn't taken to cover them. */
  unreadable: { file: string; line: number; reason: string }[];
  /** For each file, the custom properties it reads, and how many size props it gives components by a token's step
   * (`p="md"`), which is how a component library's tokens are used from code, and how many it gives them by number
   * (`gap={8}`, `fontSize: 12`), which isn't. `uses` counts each use: a token's name for every `var()` that reads it,
   * and a scale and step (`space md`) for every prop or theme read that names the step. */
  mentions?: Map<string, { reads: Set<string>; steps: number; numbers: number; uses: Map<string, number> }>;
}

/** The props by which a component library's components are sized from code. */
const SIZE_PROPS = 'p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|rowGap|columnGap|fz|size|radius|spacing|lh|h|w|miw|maw|mih|mah|gutter|verticalSpacing|horizontalSpacing';
/** A size prop set to a step of its scale: Mantine's `p="md"`, `gap="xs"`, `fz="sm"`. */
const STEP_PROP = new RegExp(`\\b(?:${SIZE_PROPS})\\s*=\\s*\\{?\\s*["'\`](?:xs|sm|md|lg|xl)["'\`]`, 'g');
/** The same props given a number instead (`gap={8}`, `p={rem(12)}`), and sizes written as numbers in a style object
 * (`fontSize: 12`, `padding: '12px 16px'`). */
const NUMBER_PROP = new RegExp(`\\b(?:${SIZE_PROPS})\\s*=\\s*\\{\\s*(?:-?\\d|r?em\\()`, 'g');
/** Where code names one step of a scale: a spacing prop (`gap="md"`), `radius="md"`, a font size (`fz="sm"`, or
 * `size="sm"` on a component that is text), and the theme object (`theme.spacing.md`). */
const SPACE_PROPS = 'p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|rowGap|columnGap|spacing|gutter|verticalSpacing|horizontalSpacing';
const A_STEP = `\\s*=\\s*\\{?\\s*["'\`]([a-z\\d]+)["'\`]`;
const STEP_USES: [RegExp, string][] = [
  [new RegExp(`\\b(?:${SPACE_PROPS})${A_STEP}`, 'g'), 'space'],
  [new RegExp(`\\bradius${A_STEP}`, 'g'), 'radius'],
  [new RegExp(`\\b(?:fz|fontSize)${A_STEP}`, 'g'), 'fontSize'],
  [new RegExp(`<(?:Text|Title|Anchor|Code|Highlight|Blockquote|List|Mark)\\b[^>]*\\bsize${A_STEP}`, 'g'), 'fontSize'],
  [/\btheme\.spacing\.([a-z\d]+)\b/g, 'space'],
  [/\btheme\.radius\.([a-z\d]+)\b/g, 'radius'],
  [/\btheme\.fontSizes\.([a-z\d]+)\b/g, 'fontSize'],
];
const STYLE_NUMBER = /\b(?:padding|margin|gap|fontSize|borderRadius|lineHeight|(?:padding|margin)(?:Top|Bottom|Left|Right|Inline|Block))\s*:\s*["'`]?-?\d/g;

const SCRIPT = new Set(['.js', '.jsx', '.mjs', '.ts', '.tsx', '.mts']);
const MARKUP = new Set(['.html', '.vue', '.svelte', '.astro']);
const TAILWIND = 'color font text spacing radius shadow ease animate container tracking leading blur default tw'
  .split(' ')
  .map((name) => `--${name}${name === 'spacing' ? '' : '-'}`);

/** Not parsed, but a custom property set in one is set. */
const NAMES_ONLY = new Set(['.scss', '.sass', '.less', '.styl', '.pcss', '.postcss']);
const SKIPPED_DIRECTORIES = new Set(['__tests__', '__mocks__', '__fixtures__', 'node_modules', 'dist', 'build', 'coverage', '.git']);

const isStyleFile = (name: string) => {
  const extension = extname(name);
  if (/\.(?:spec|test|stories|story)\.|\.d\.ts$/.test(name)) return false;
  return extension === '.css' || NAMES_ONLY.has(extension) || SCRIPT.has(extension) || MARKUP.has(extension);
};

function expand(paths: string[]): string[] {
  const files = paths.flatMap((given) => {
    const path = resolve(given);
    if (!existsSync(path)) throw new Error(`Style file not found: ${path}`);
    if (!statSync(path).isDirectory()) return [path];
    return readdirSync(path, { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name))
      .flatMap((entry) => {
        const child = join(path, entry.name);
        if (entry.isDirectory()) return SKIPPED_DIRECTORIES.has(entry.name) ? [] : expand([child]);
        return isStyleFile(entry.name) ? [child] : [];
      });
  });
  return [...new Set(files)];
}

/** Blanks out a stretch of text but keeps its line breaks, so lines stay true. */
const blank = (text: string) => text.replace(/[^\n]/g, ' ');

/** The index just past the bracket that closes the one at `open`, skipping strings. */
function closing(text: string, open: number): number {
  const pairs: Record<string, string> = { '{': '}', '(': ')', '[': ']' };
  const stack: string[] = [];
  for (let index = open; index < text.length; index++) {
    const char = text[index]!;
    if (char === '"' || char === "'" || char === '`') {
      for (index++; index < text.length && text[index] !== char; index++) {
        if (text[index] === '\\') index++;
        else if (char === '`' && text.startsWith('${', index)) index = closing(text, index + 1) - 1;
      }
    } else if (pairs[char]) stack.push(pairs[char]);
    else if (char === stack.at(-1)) {
      stack.pop();
      if (stack.length === 0) return index + 1;
    }
  }
  return text.length;
}

/** Comments in a script, blanked, so an example in one isn't taken for code. */
const withoutComments = (text: string) =>
  text.replace(/(?<=^|\s)\/\*[\s\S]*?\*\//g, blank).replace(/(?<=^|\s)\/\/.*$/gm, blank);

/** Each css`…` in a script, with its expressions blanked. */
function cssTemplates(text: string): { css: string; offset: number }[] {
  const found: { css: string; offset: number }[] = [];
  // Not `foo.css\`` at the end of a URL in a template string, nor a property named css.
  for (const match of text.matchAll(/(?<![\w$.])css`/g)) {
    const start = match.index + match[0].length;
    let css = '';
    let index = start;
    while (index < text.length && text[index] !== '`') {
      if (text.startsWith('${', index)) {
        const end = closing(text, index + 1);
        // A comment keeps the CSS valid where the expression stood for a value or a whole block.
        css += `/*${blank(text.slice(index + 2, end - 2))}*/`.slice(0, end - index);
        index = end;
      } else {
        const length = text[index] === '\\' ? 2 : 1;
        css += text.slice(index, index + length);
        index += length;
      }
    }
    found.push({ css, offset: start });
  }
  return found;
}

/** The lines a comment for stylelint turns a rule off on: someone saw the problem and kept it. */
function disabledLines(css: string): (line: number) => boolean {
  if (!css.includes('stylelint-disable')) return () => false;
  const lines = css.split('\n');
  const off = new Set<number>();
  let on = true;
  lines.forEach((text, at) => {
    const [, kind] = text.match(/stylelint-(disable-next-line|disable-line|disable|enable)\b/) ?? [];
    if (kind === 'disable-next-line') {
      // The reason may go on for a few lines before the comment ends.
      let next = at;
      while (next < lines.length - 1 && !lines[next]!.includes('*/')) next++;
      off.add(next + 2);
    } else if (kind === 'disable-line') off.add(at + 1);
    else if (kind === 'disable') on = false;
    else if (kind === 'enable') on = true;
    if (!on) off.add(at + 1);
  });
  return (line) => off.has(line);
}

const parses = (css: string) => {
  try {
    postcss.parse(css);
    return true;
  } catch {
    return false;
  }
};

/** All the CSS in a file that isn't a stylesheet, on the lines it's on. */
export function cssIn(file: string, text: string): string {
  const extension = extname(file);
  const parts = SCRIPT.has(extension)
    ? // A template that isn't CSS after all is left out, so it can't stop the file's tokens being read.
      cssTemplates(withoutComments(text)).filter(({ css }) => parses(css))
    : [...text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((block) => ({
        css: block[1]!,
        offset: block.index + block[0].indexOf('>') + 1,
      }));
  let out = '';
  for (const { css, offset } of parts) out += blank(text.slice(out.length, offset)) + css;
  return out;
}

/** A script's or markup's text with its CSS blanked, so a class a stylesheet names isn't taken for one the code uses. */
export function withoutCss(file: string, text: string): string {
  if (SCRIPT.has(extname(file))) {
    let out = text;
    for (const { css, offset } of cssTemplates(text)) out = out.slice(0, offset) + blank(css) + out.slice(offset + css.length);
    return out;
  }
  return text.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, blank);
}

const kebab = (name: string) =>
  name.startsWith('--') ? name : name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/** React's number values that aren't pixels. */
const UNITLESS = /^(?:opacity|z-index|font-weight|line-height|flex|flex-grow|flex-shrink|order|zoom)$/;

/** The plain strings and numbers in a JSX `style={{ … }}`. */
function jsxStyles(text: string): { property: string; value: string; offset: number; inline: { property: string; value: string }[] }[] {
  const found: { property: string; value: string; offset: number; inline: { property: string; value: string }[] }[] = [];
  for (const match of text.matchAll(/\bstyle=\{\s*\{/g)) {
    const open = match.index + match[0].length - 1;
    const body = text.slice(open + 1, closing(text, open) - 1);
    const pair = /(?:^|[,{\n])\s*(?:(['"])([\w-]+)\1|(\w+))\s*:\s*(?:(['"])([^'"\n]*)\4|(-?[\d.]+))\s*(?=,|$|\n)/g;
    const inline: { property: string; value: string }[] = [];
    for (const entry of body.matchAll(pair)) {
      const property = kebab(entry[2] ?? entry[3]!);
      const number = entry[6];
      const unit = number && number !== '0' && !UNITLESS.test(property) ? 'px' : '';
      const leading = entry[0].match(/^[,{\s]*/)![0].length;
      inline.push({ property, value: entry[5] ?? `${number}${unit}` });
      found.push({
        property,
        value: entry[5] ?? `${number}${unit}`,
        offset: open + 1 + entry.index + leading,
        inline,
      });
    }
  }
  return found;
}

/** Reads one file's text into `styles`. */
function readText(file: string, text: string, styles: Styles) {
  const lineAt = (offset: number) => text.slice(0, offset).split('\n').length;
  const reads = new Set([...text.matchAll(/var\(\s*(--[\w-]+)/g)].map((match) => match[1]!));
  const isCode = SCRIPT.has(extname(file)) || MARKUP.has(extname(file));
  const count = (pattern: RegExp) => (isCode ? (text.match(pattern) ?? []).length : 0);
  const uses = new Map<string, number>();
  const use = (key: string) => void uses.set(key, (uses.get(key) ?? 0) + 1);
  for (const match of text.matchAll(/var\(\s*(--[\w-]+)/g)) use(match[1]!);
  if (isCode) for (const [pattern, scale] of STEP_USES) for (const match of text.matchAll(pattern)) use(`${scale} ${match[1]}`);
  (styles.mentions ??= new Map()).set(file, { reads, steps: count(STEP_PROP), numbers: count(NUMBER_PROP) + count(STYLE_NUMBER), uses });

  const known = new Map<unknown, string[]>();
  const setIn = (rule: Container | Document | undefined): string[] => {
    if (!known.has(rule)) {
      const names = (rule?.nodes ?? []).flatMap((node) => (node.type === 'decl' && node.prop.startsWith('--') ? [node.prop] : []));
      known.set(rule, names);
    }
    return known.get(rule)!;
  };

  const siblings = new Map<unknown, StyleDeclaration['siblings']>();
  const besides = (rule: Container | Document | undefined) => {
    if (!siblings.has(rule)) {
      siblings.set(
        rule,
        (rule?.nodes ?? []).flatMap((node) => (node.type === 'decl' ? [{ property: node.prop.toLowerCase(), value: node.value.trim() }] : [])),
      );
    }
    return siblings.get(rule)!;
  };

  const readCss = (css: string, offset: number, inline = false) => {
    const firstLine = lineAt(offset) - 1;
    let root;
    try {
      root = postcss.parse(css);
    } catch (error) {
      const { line = 1, reason = String(error) } = error as { line?: number; reason?: string };
      styles.unreadable.push({ file, line: firstLine + line, reason });
      return;
    }
    root.walkAtRules('import', (rule) => {
      // Tailwind's theme is in a package, and whatever it has is under these.
      if (/^['"]tailwindcss\b/.test(rule.params)) for (const prefix of TAILWIND) styles.prefixes.add(prefix);
    });
    root.walkAtRules(/^(?:property|mixin|include|apply)$/, (rule) => {
      for (const name of namesIn(rule)) styles.declared.add(name);
    });
    // `[style*='--shiki-light']` is about elements that set it.
    root.walkRules((rule) => {
      for (const [name] of rule.selector.matchAll(/(?<![\w-])--[\w-]+/g)) styles.declared.add(name);
    });
    const letBe = disabledLines(css);
    root.walkDecls((declaration) => {
      if (declaration.prop.startsWith('--')) styles.declared.add(declaration.prop);
      const context: string[] = [];
      const within: string[] = [];
      let parent: Container | Document | undefined = declaration.parent;
      while (parent && parent.type !== 'root') {
        if (parent.type === 'atrule') {
          const { name, params } = parent as AtRule;
          context.push(`${name} ${params}`.trim());
        } else if (parent.type === 'rule') within.unshift((parent as Rule).selector);
        parent = parent.parent as Container | Document | undefined;
      }
      const rule = declaration.parent?.type === 'rule' ? (declaration.parent as Rule) : undefined;
      styles.declarations.push({
        property: declaration.prop.startsWith('--') ? declaration.prop : declaration.prop.toLowerCase(),
        value: declaration.value.trim(),
        file,
        line: firstLine + (inline ? 1 : (declaration.source?.start?.line ?? 1)),
        endLine: firstLine + (inline ? 1 : (declaration.source?.end?.line ?? 1)),
        context,
        selectors: rule?.selectors ?? [],
        within,
        onlyCustom: !!declaration.parent?.every(
          (node) => node.type !== 'decl' || node.prop.startsWith('--') || node.prop === 'color-scheme',
        ),
        sets: setIn(declaration.parent),
        siblings: besides(declaration.parent),
        disabled: letBe(declaration.source?.start?.line ?? 1),
      });
    });
  };

  /** Names set in a style written as text, as in `--depth: ${depth}`. */
  const declareInStrings = (code: string) => {
    for (const match of code.matchAll(/[`'"][^`'"\n]*?[`'"]/g)) {
      for (const [, name] of match[0].matchAll(/(?<![\w-])(--[\w-]+)\s*:/g)) styles.declared.add(name!);
    }
  };

  const extension = extname(file);
  if (NAMES_ONLY.has(extension)) {
    for (const [, name] of text.matchAll(/(?<![\w-])(--[\w-]+)\s*:/g)) styles.declared.add(name!);
    return;
  }
  if (extension !== '.css') styles.scripts = true;
  for (const match of text.matchAll(/var\(\s*(--[\w-]+)\s*,/g)) styles.optional.add(match[1]!);
  if (extension === '.css') {
    readCss(text, 0);
  } else if (SCRIPT.has(extension)) {
    // A component's documentation names the properties that are for its user to set.
    for (const match of text.matchAll(/@cssprop(?:erty)?\s+(?:\{[^}]*\}\s*)?\[?(--[\w-]+)/g)) styles.declared.add(match[1]!);
    // Naming a property in quotes is how a script sets one.
    const code = withoutComments(text);
    for (const match of code.matchAll(/(['"`])(--[\w-]+)\1/g)) styles.declared.add(match[2]!);
    for (const match of code.matchAll(/var\((--[\w-]*-)\$\{/g)) styles.readPrefixes.add(match[1]!);
    for (const match of code.matchAll(/(?<!var\()(--[\w-]*-)\$\{|(['"])(--[\w-]*-)\2\s*\+/g)) {
      styles.prefixes.add(match[1] ?? match[3]!);
    }
    declareInStrings(code);
    for (const { css, offset } of cssTemplates(code)) readCss(css, offset);
    for (const { property, value, offset, inline } of jsxStyles(code)) {
      if (property.startsWith('--')) styles.declared.add(property);
      const line = lineAt(offset);
      styles.declarations.push({ property, value, file, line, endLine: line, context: [], selectors: [], within: [], onlyCustom: false, sets: [], siblings: [], inline, disabled: false });
    }
  } else {
    const markup = text.replace(/<!--[\s\S]*?-->/g, blank);
    for (const block of markup.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi)) {
      const offset = block.index + block[0].indexOf('>') + 1;
      if (/\blang=["'](?!css|postcss)/.test(block[1]!)) {
        styles.unreadable.push({ file, line: lineAt(offset), reason: 'only plain CSS is read' });
      } else readCss(block[2]!, offset);
    }
    const outside = markup
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, blank)
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, blank);
    // `:style`, `[style]` and `style={…}` are code; a plain attribute is CSS.
    for (const match of outside.matchAll(/(?<![:\w.[-])style=(["'])([^"'{}]*)\1/g)) {
      readCss(match[2]!, match.index + match[0].indexOf(match[1]!) + 1, true);
    }
    for (const match of markup.matchAll(/(['"`])(--[\w-]+)\1/g)) styles.declared.add(match[2]!);
    declareInStrings(markup);
    // Astro's `define:vars={{ 'size': … }}`, and Svelte's `style:--size={…}` and `--size={…}`.
    for (const match of markup.matchAll(/define:vars=\{\{([\s\S]*?)\}\}/g)) {
      for (const [, quoted, plain] of match[1]!.matchAll(/(?:^|,)\s*(?:['"]([\w-]+)['"]|(\w+))\s*(?=[:,]|$)/g)) {
        styles.declared.add(`--${quoted ?? plain}`);
      }
    }
    for (const [, name] of markup.matchAll(/\s(?:style:)?(--[\w-]+)=/g)) styles.declared.add(name!);
  }
}

const empty = (): Styles => ({
  declarations: [],
  alongside: [],
  declared: new Set(),
  prefixes: new Set(),
  readPrefixes: new Set(),
  optional: new Set(),
  scripts: false,
  unreadable: [],
  mentions: new Map(),
});

/**
 * Reads component styles: CSS files, css`…` templates (Lit, Stencil), JSX `style`
 * objects, and `<style>` blocks and `style` attributes in HTML, Vue, Svelte and
 * Astro. A value built at run time can't be read, so it isn't reported on.
 */
export function readStyles(paths: string[]): Styles {
  const styles = empty();
  for (const file of expand(paths)) readText(file, readFileSync(file, 'utf8'), styles);
  return styles;
}

/** Reads styles from text. The file's name says which kind it is. */
export function readStyleText(file: string, text: string): Styles {
  if (!isStyleFile(file) || NAMES_ONLY.has(extname(file))) {
    throw new Error(`${file}: styles are read from CSS, JavaScript, TypeScript, HTML, Vue, Svelte and Astro.`);
  }
  const styles = empty();
  readText(file, text, styles);
  return styles;
}
