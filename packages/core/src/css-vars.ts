import { dirname, resolve } from 'node:path';
import postcss, { type Rule } from 'postcss';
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
 * wins. Rules nested in `@media` or `@supports` are skipped: a theme here is a
 * selector, and a media-query variant would blur which theme a value belongs to.
 */
export function loadThemeLayers(
  files: string[],
  themes: ThemeConfig[],
  view: FileView = disk,
): ThemeLayers {
  const layers: ThemeLayers = new Map(themes.map((theme) => [theme.name, new Map()]));
  const selectors = themes.map((theme) => [theme.name, new Set(selectorsOf(theme))] as const);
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
      const parent = rule.parent;
      if (parent?.type === 'atrule' && (parent as { name?: string }).name !== 'layer') return;
      const written = rule.selectors.map(normalize);
      const declaring = selectors.flatMap(([theme, own]) =>
        written.some((selector) => own.has(selector)) ? [layers.get(theme)!] : [],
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
