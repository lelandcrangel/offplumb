import { dirname, resolve } from 'node:path';
import postcss, { type AtRule, type Container, type Document, type Rule } from 'postcss';
import { disk, type FileView } from './files.js';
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
export const normalize = (selector: string) => selector.replace(/\s+/g, ' ').replace(/"/g, "'").trim();

const IMPORT = /^(?:url\()?\s*['"]?([^'")\s]+)['"]?\s*\)?/;

const mediaKey = (query: string) => query.toLowerCase().replace(/^@media\s*/, '').replace(/\s+/g, '');

/** The media queries around a rule, with undefined for anything else it depends on. Layers don't count. */
function conditions(rule: Rule): (string | undefined)[] {
  const found: (string | undefined)[] = [];
  let parent: Container | Document | undefined = rule.parent;
  while (parent && parent.type !== 'root') {
    if (parent.type === 'atrule') {
      const { name, params } = parent as AtRule;
      if (name === 'media') found.push(mediaKey(params));
      else if (name !== 'layer') found.push(undefined);
    } else if (parent.type === 'rule') found.push(undefined);
    parent = parent.parent as Container | Document | undefined;
  }
  return found;
}

/** Selectors for a whole page or component, where tokens are set. */
export const ROOT = /^(?:(?::root|:host|html|body)(?:[:[.(][^\s>+~]*)?|\*|::backdrop|:where\(:root\)|:where\(:host\))$/;

/** The selectors a theme is declared under. */
export const selectorsOf = ({ selector }: ThemeConfig) => [selector ?? []].flat().map(normalize);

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
    const root = postcss.parse(view.read(path), { from: path });
    root.walkAtRules('import', (rule) => {
      const target = rule.params.match(IMPORT)?.[1];
      if (target && !/^[a-z]+:/i.test(target)) visit(resolve(dirname(path), target));
    });
    root.walkAtRules('property', (rule) => void names.add(rule.params.trim()));
    root.walkDecls(/^--/, (declaration) => void names.add(declaration.prop));
  };
  files.forEach(visit);
  return { names, visited };
}

/**
 * Reads custom-property declarations from CSS, grouped by theme.
 *
 * Follows relative `@import`s first, as the cascade would, so a later declaration
 * wins. Rules nested in `@media` are skipped unless that query is a theme's, and so are
 * rules in `@supports`: they would blur which theme a value belongs to.
 */
export function loadThemeLayers(
  files: string[],
  themes: ThemeConfig[],
  view: FileView = disk,
): ThemeLayers {
  const layers: ThemeLayers = new Map(themes.map((theme) => [theme.name, new Map()]));
  const inBase = themes[0] ? selectorsOf(themes[0]) : [];
  const places = themes.map((theme) => {
    const own = selectorsOf(theme);
    return {
      name: theme.name,
      media: theme.media === undefined ? undefined : mediaKey(theme.media),
      selectors: new Set(theme.media !== undefined && own.length === 0 ? inBase : own),
    };
  });
  const visited = new Set<string>();

  const visit = (file: string) => {
    const path = resolve(file);
    if (visited.has(path)) return;
    visited.add(path);
    if (!view.exists(path)) throw new Error(`CSS file not found: ${path}`);

    const root = postcss.parse(view.read(path), { from: path });

    root.walkAtRules('import', (rule) => {
      const target = rule.params.match(IMPORT)?.[1];
      if (!target || /^[a-z]+:/i.test(target)) return;
      const imported = resolve(dirname(path), target);
      if (view.exists(imported)) visit(imported);
    });

    root.walkRules((rule: Rule) => {
      const around = conditions(rule);
      if (around.length > 1 || around.some((query) => query === undefined)) return;
      const written = rule.selectors.map(normalize);
      const declaring = places.flatMap(({ name, media, selectors }) =>
        media === around[0] && written.some((selector) => selectors.has(selector)) ? [layers.get(name)!] : [],
      );
      if (declaring.length === 0) return;
      rule.each((node) => {
        if (node.type !== 'decl' || !node.prop.startsWith('--')) return;
        // One object for every theme the rule is for, so a theme's own can be told from one it shares.
        const declaration = {
          name: node.prop,
          value: node.value.trim(),
          file: path,
          line: node.source?.start?.line ?? 0,
          endLine: node.source?.end?.line ?? 0,
        };
        for (const layer of declaring) layer.set(node.prop, declaration);
      });
    });
  };

  for (const file of files) visit(file);
  return layers;
}
