import { dirname, resolve } from 'node:path';
import postcss, { type AtRule, type ChildNode, type Container, type Document, type Rule } from 'postcss';
import { disk, type FileView } from './files.js';
import { cssIn } from './styles.js';
import { withMantineCss } from './mantine.js';
import type { ThemeConfig } from './types.js';

export interface Declaration {
  name: string;
  value: string;
  file: string;
  line: number;
  endLine: number;
}

/** Theme name → custom property → its last declaration in that theme's selectors. */
export type ThemeLayers = Map<string, Map<string, Declaration>>;

/** One way of writing a selector, so the same one matches however it's spaced or quoted. */
export const normalize = (selector: string) =>
  selector
    .replace(/\s+/g, ' ')
    .replace(/\[\s*([\w|-]+)\s*([~|^$*]?=)\s*(?:"([^"\]]*)"|'([^'\]]*)'|([^\s"'\]]+))\s*\]/g, (_, name, sign, ...values) => {
      const value = values.slice(0, 3).find((part) => part !== undefined) ?? '';
      return `[${name}${sign}'${value}']`;
    })
    .trim();

/**
 * What a selector for the whole page or a theme says once the ways to write it are taken away:
 * `:root` on its own or doubled, `html`, and `:where()`, in front of `[data-theme='dark']` or not.
 */
export function canonical(selector: string): string {
  const plain = normalize(selector).replace(/:(?:where|is)\(([^(),]*)\)/g, '$1');
  const doubled = plain.replace(/^(?::root|html)+(?=$|[:.[])/, ':root');
  return doubled.replace(/^:root(?=[.[])/, '').replace(/^((?:\.[\w-]+|\[[^\]]*\]))\1+$/, '$1');
}

/** How specific a selector for a page or theme is, to tell which of two rules wins. */
function specificity(selector: string): number {
  const seen = normalize(selector).replace(/:where\([^()]*\)/g, '').replace(/:(?:is|not)\(([^()]*)\)/g, '$1');
  const classes = seen.match(/\.[\w-]+|\[[^\]]*\]|(?<!:):[\w-]+/g)?.length ?? 0;
  return classes * 10 + (seen.match(/(?:^|[\s>+~])[a-z][\w-]*/gi)?.length ?? 0);
}

const IMPORT = /^(?:url\()?\s*['"]?([^'")\s]+)['"]?\s*\)?/;

/** A file's CSS. Tokens may be kept in a script's css`` or in a component's <style>. */
function cssOf(path: string, view: FileView): string {
  if (path.endsWith('.css')) return view.read(path);
  const text = view.read(path);
  const css = cssIn(path, text);
  if (!/\.[cm]?[jt]sx?$/.test(path)) return css;
  // And what the Mantine theme a script holds makes Mantine set.
  return withMantineCss(path, text, css, (file) => {
    try {
      return view.exists(file) ? view.read(file) : undefined;
    } catch {
      return undefined;
    }
  });
}

const mediaKey = (query: string) => query.toLowerCase().replace(/^@media\s*/, '').replace(/\s+/g, '');

/** True where a current browser takes the rules in an `@supports`. Those for one browser aren't for all of them. */
const isSupported = (query: string) => !/^\s*not\b|-(?:moz|ms|webkit|apple|o)-/i.test(query);

/** The media queries around a rule, with undefined for anything else it depends on. Layers don't count. */
function conditions(rule: Rule): (string | undefined)[] {
  const found: (string | undefined)[] = [];
  let parent: Container | Document | undefined = rule.parent;
  while (parent && parent.type !== 'root') {
    if (parent.type === 'atrule') {
      const { name, params } = parent as AtRule;
      if (name === 'media') found.push(mediaKey(params));
      else if (name !== 'layer' && !(name === 'supports' && isSupported(params))) found.push(undefined);
    }
    parent = parent.parent as Container | Document | undefined;
  }
  return found;
}

/** A rule's selectors with the rules it's nested in written out: `:root { &.dark }` is `:root.dark`. */
function selectorsIn(rule: Rule): string[] {
  let parent: Container | Document | undefined = rule.parent;
  while (parent && parent.type !== 'root' && parent.type !== 'rule') parent = parent.parent as Container | Document | undefined;
  if (parent?.type !== 'rule') return rule.selectors;
  return selectorsIn(parent as Rule).flatMap((outer) =>
    rule.selectors.map((own) => (own.includes('&') ? own.replaceAll('&', outer) : `${outer} ${own}`)),
  );
}

/** Selectors for a whole page or component, where tokens are set. */
export const ROOT = /^(?:(?::root|:host|html|body)(?:[:[.(][^\s>+~]*)?|\*|::backdrop|:where\(:root\)|:where\(:host\))$/;

/** The selectors a theme is declared under. */
export const selectorsOf = ({ selector }: ThemeConfig) => [selector ?? []].flat().map(normalize);

/** The custom properties an `@property` registers, or that are handed to a mixin to set. */
export const namesIn = (rule: AtRule) =>
  [...rule.params.replace(/var\([^)]*\)/g, '').matchAll(/(?<![\w-])--[\w-]+/g)].map(([name]) => name);

/** Every custom property a set of CSS files declares, under any selector. */
export function declaredIn(files: string[], view: FileView = disk): Set<string> {
  return readAll(files, view).names;
}

/** The files, and the ones they import. */
export function withImports(files: string[], view: FileView = disk): Set<string> {
  return readAll(files, view).visited;
}

function readAll(files: string[], view: FileView) {
  const names = new Set<string>();
  const visited = new Set<string>();
  const visit = (file: string) => {
    const path = resolve(file);
    if (visited.has(path) || !view.exists(path)) return;
    visited.add(path);
    const root = postcss.parse(cssOf(path, view), { from: path });
    root.walkAtRules('import', (rule) => {
      const target = rule.params.match(IMPORT)?.[1];
      if (target && !/^[a-z]+:/i.test(target)) visit(resolve(dirname(path), target));
    });
    root.walkAtRules(/^(?:property|mixin|include|apply)$/, (rule) => {
      for (const name of namesIn(rule)) names.add(name);
    });
    root.walkDecls(/^--/, (declaration) => void names.add(declaration.prop));
  };
  files.forEach(visit);
  return { names, visited };
}

/**
 * Reads custom-property declarations from CSS, grouped by theme.
 *
 * Follows relative `@import`s first, as the cascade would, so a later declaration
 * wins, unless the earlier one's selector is more specific. Rules nested in `@media` are
 * skipped unless that query is a theme's: they would blur which theme a value belongs to.
 * Rules in `@supports` count, since a current browser supports what it asks for.
 */
export function loadThemeLayers(
  files: string[],
  themes: ThemeConfig[],
  view: FileView = disk,
): ThemeLayers {
  const layers: ThemeLayers = new Map(themes.map((theme) => [theme.name, new Map()]));
  const selectorsFor = (theme: ThemeConfig) => selectorsOf(theme).map(canonical);
  const inBase = themes[0] ? selectorsFor(themes[0]) : [];
  /** How specific the rule was that set each declaration. */
  const strength = new Map(themes.map(({ name }) => [name, new Map<string, number>()]));
  const places = themes.map((theme) => {
    const own = selectorsFor(theme);
    return {
      name: theme.name,
      media: theme.media === undefined ? undefined : mediaKey(theme.media),
      selectors: new Set(theme.media !== undefined && own.length === 0 ? inBase : own),
    };
  });
  const visited = new Set<string>();
  /** What the base theme's rules for the whole page set, before any rule for that theme alone. */
  const shared = new Map<string, Declaration>();
  /** With two themes, `html:not(.dark)` is the other one: VitePress sites write their light theme that way. */
  const otherThan = (selector: string) => {
    const not = selector.match(/^:root:not\(([^()]+)\)$/)?.[1];
    if (!not || places.length !== 2) return selector;
    const inner = canonical(not);
    const index = places.findIndex(({ media, selectors }) => media === undefined && selectors.has(inner));
    const other = places[1 - index];
    return index === -1 || other!.media !== undefined ? selector : ([...other!.selectors][0] ?? selector);
  };

  const visit = (file: string) => {
    const path = resolve(file);
    if (visited.has(path)) return;
    visited.add(path);
    if (!view.exists(path)) throw new Error(`CSS file not found: ${path}`);

    const root = postcss.parse(cssOf(path, view), { from: path });

    root.walkAtRules('import', (rule) => {
      const target = rule.params.match(IMPORT)?.[1];
      if (!target || /^[a-z]+:/i.test(target)) return;
      const imported = resolve(dirname(path), target);
      if (view.exists(imported)) visit(imported);
    });

    root.walkRules((rule: Rule) => {
      const around = conditions(rule);
      if (around.length > 1 || around.some((query) => query === undefined)) return;
      const written = selectorsIn(rule).map((selector) => ({ is: otherThan(canonical(selector)), weight: specificity(selector) }));
      const declaring = places.flatMap(({ name, media, selectors }) => {
        const matching = written.filter(({ is }) => selectors.has(is));
        if (media !== around[0] || matching.length === 0) return [];
        return [{ layer: layers.get(name)!, weights: strength.get(name)!, weight: Math.max(...matching.map(({ weight }) => weight)) }];
      });
      if (declaring.length === 0) return;
      // The base theme's rule for the whole page, as against one for that theme alone, like Starlight's
      // `:root[data-theme='dark']` beside its `:root`: what the others take from the base is the page's.
      const base = places[0];
      const isShared = !!base && base.media === undefined && written.some(({ is }) => /^(?::root|:host|body|\*)$/.test(is) && base.selectors.has(is));
      const read = (node: ChildNode) => {
        if (node.type === 'atrule' && (node.name === 'layer' || (node.name === 'supports' && isSupported(node.params)))) node.each(read);
        if (node.type !== 'decl' || !node.prop.startsWith('--')) return;
        // One object for every theme the rule is for, so a theme's own can be told from one it shares.
        const declaration = {
          name: node.prop,
          value: node.value.trim(),
          file: path,
          line: node.source?.start?.line ?? 0,
          endLine: node.source?.end?.line ?? 0,
        };
        for (const { layer, weights, weight } of declaring) {
          if ((weights.get(node.prop) ?? 0) > weight) continue;
          weights.set(node.prop, weight);
          layer.set(node.prop, declaration);
        }
        if (isShared) shared.set(node.prop, declaration);
      };
      rule.each(read);
    });
  };

  for (const file of files) visit(file);
  // Where the base theme's own rule replaced the page's value, the other themes still have the page's.
  const baseLayer = themes[0] ? layers.get(themes[0].name)! : undefined;
  for (const [name, declaration] of shared) {
    if (baseLayer?.get(name) === declaration) continue;
    for (const theme of themes.slice(1)) {
      const layer = layers.get(theme.name)!;
      if (!layer.has(name)) layer.set(name, declaration);
    }
  }
  return layers;
}
