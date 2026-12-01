import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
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
}

export interface Styles {
  declarations: StyleDeclaration[];
  /** Custom properties declared or set anywhere in the files. */
  declared: Set<string>;
  /** The start of names that scripts finish as they run: `--avatar-size-${key}`. */
  prefixes: Set<string>;
  /** Places that couldn't be read, so a clean result isn't taken to cover them. */
  unreadable: { file: string; line: number; reason: string }[];
}

const SCRIPT = new Set(['.js', '.jsx', '.mjs', '.ts', '.tsx', '.mts']);
const MARKUP = new Set(['.html', '.vue', '.svelte', '.astro']);
const SKIPPED_DIRECTORIES = new Set(['node_modules', 'dist', 'build', 'coverage', '.git']);

const isStyleFile = (name: string) => {
  const extension = extname(name);
  if (/\.(?:spec|test|stories|story)\.|\.d\.ts$/.test(name)) return false;
  return extension === '.css' || SCRIPT.has(extension) || MARKUP.has(extension);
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
  for (const match of text.matchAll(/\bcss`/g)) {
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

const kebab = (name: string) =>
  name.startsWith('--') ? name : name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/** React's number values that aren't pixels. */
const UNITLESS = /^(?:opacity|z-index|font-weight|line-height|flex|flex-grow|flex-shrink|order|zoom)$/;

/** The plain strings and numbers in a JSX `style={{ … }}`. */
function jsxStyles(text: string): { property: string; value: string; offset: number }[] {
  const found: { property: string; value: string; offset: number }[] = [];
  for (const match of text.matchAll(/\bstyle=\{\s*\{/g)) {
    const open = match.index + match[0].length - 1;
    const body = text.slice(open + 1, closing(text, open) - 1);
    const pair = /(?:^|[,{\n])\s*(?:(['"])([\w-]+)\1|(\w+))\s*:\s*(?:(['"])([^'"\n]*)\4|(-?[\d.]+))\s*(?=,|$|\n)/g;
    for (const entry of body.matchAll(pair)) {
      const property = kebab(entry[2] ?? entry[3]!);
      const number = entry[6];
      const unit = number && number !== '0' && !UNITLESS.test(property) ? 'px' : '';
      const leading = entry[0].match(/^[,{\s]*/)![0].length;
      found.push({
        property,
        value: entry[5] ?? `${number}${unit}`,
        offset: open + 1 + entry.index + leading,
      });
    }
  }
  return found;
}

/** Reads one file's text into `styles`. */
function readText(file: string, text: string, styles: Styles) {
  const lineAt = (offset: number) => text.slice(0, offset).split('\n').length;

  const known = new Map<unknown, string[]>();
  const setIn = (rule: Container | Document | undefined): string[] => {
    if (!known.has(rule)) {
      const names = (rule?.nodes ?? []).flatMap((node) => (node.type === 'decl' && node.prop.startsWith('--') ? [node.prop] : []));
      known.set(rule, names);
    }
    return known.get(rule)!;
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
    root.walkAtRules('property', (rule) => void styles.declared.add(rule.params.trim()));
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
  if (extension === '.css') {
    readCss(text, 0);
  } else if (SCRIPT.has(extension)) {
    // A component's documentation names the properties that are for its user to set.
    for (const match of text.matchAll(/@cssprop(?:erty)?\s+(?:\{[^}]*\}\s*)?\[?(--[\w-]+)/g)) styles.declared.add(match[1]!);
    // Naming a property in quotes is how a script sets one.
    const code = withoutComments(text);
    for (const match of code.matchAll(/(['"`])(--[\w-]+)\1/g)) styles.declared.add(match[2]!);
    for (const match of code.matchAll(/`(--[\w-]*-)\$\{|(['"])(--[\w-]*-)\2\s*\+/g)) {
      styles.prefixes.add(match[1] ?? match[3]!);
    }
    declareInStrings(code);
    for (const { css, offset } of cssTemplates(code)) readCss(css, offset);
    for (const { property, value, offset } of jsxStyles(code)) {
      if (property.startsWith('--')) styles.declared.add(property);
      const line = lineAt(offset);
      styles.declarations.push({ property, value, file, line, endLine: line, context: [], selectors: [], within: [], onlyCustom: false, sets: [] });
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

const empty = (): Styles => ({ declarations: [], declared: new Set(), prefixes: new Set(), unreadable: [] });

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
  if (!isStyleFile(file)) {
    throw new Error(`${file}: styles are read from CSS, JavaScript, TypeScript, HTML, Vue, Svelte and Astro.`);
  }
  const styles = empty();
  readText(file, text, styles);
  return styles;
}
