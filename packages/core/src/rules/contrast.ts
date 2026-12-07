import { relative, sep } from 'node:path';
import { isAllowed } from '../allow.js';
import { colorKey, contrast, isNeutral, luminance } from '../color.js';
import { ROOT, type ThemeLayers } from '../css-vars.js';
import { ThemeResolver } from '../resolve.js';
import type { StyleDeclaration, Styles } from '../styles.js';
import { roleOfToken, stateOfToken } from '../roles.js';
import { isDark } from '../scheme.js';
import { themesIn } from '../themes.js';
import type { Finding, OffplumbConfig } from '../types.js';

export const THEME_CONTRAST = 'theme-contrast';

/** Below this, text can't be read. */
const READABLE = 3;
/** The contrast text needs. */
const LEGIBLE = 4.5;

/** The parts of a compound selector that say how a thing is, and not what it is. */
const STATE = /::?[\w-]+(?:\([^()]*\))?$|\[[^\]]*\]$|\.[\w-]+$/;

/** What isn't held to a contrast, or isn't the element's own text. */
const EXEMPT = /disabled|placeholder|::(?!part|slotted)|:not\(/i;

/** A class that's there to be a color: `.has-text-success`, `.is-warning`. */
const COLOR_CLASS = /\.(?:has-)?(?:text|color|is|bg|fg|tone)-[\w-]+$/i;

/** Splits at the commas that aren't in brackets. */
function split(selector: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let at = 0; at <= selector.length; at++) {
    const char = selector[at];
    if (char === '(' || char === '[') depth++;
    else if (char === ')' || char === ']') depth--;
    else if (at === selector.length || (char === ',' && depth === 0)) {
      parts.push(selector.slice(start, at).trim());
      start = at + 1;
    }
  }
  return parts.filter(Boolean);
}

/** The selectors of a rule with the ones it's nested in written out. */
function fullSelectors(within: string[]): string[] {
  return within.reduce<string[]>((outer, rule) => {
    const own = split(rule);
    if (outer.length === 0) return own;
    return outer.flatMap((parent) => own.map((child) => (child.includes('&') ? child.replaceAll('&', parent) : `${parent} ${child}`)));
  }, []);
}

interface Side {
  value: string;
  declaration: StyleDeclaration;
}

interface Element {
  selector: string;
  color: Map<string, Side>;
  background: Map<string, Side>;
}

/**
 * Flags text that can be read on its background in one theme and not in another.
 *
 * Each of the two colors may be a token that follows the theme, and each may be fine alone.
 * They're compared where they meet: in one rule, in two rules for one selector, or in a
 * state that takes one of them from the element it's a state of.
 */
export function checkThemeContrast(styles: Styles, layers: ThemeLayers, config: OffplumbConfig): Finding[] {
  if (config.themes.length < 2) return [];
  const base = config.themes[0]!.name;
  const themes = config.themes.map(({ name }) => name);
  const resolver = new ThemeResolver(layers, base);
  const tokens = new Set([...layers.values()].flatMap((layer) => [...layer.keys()]));
  const { isElsewhere, isThemeSelector, themesOf, bareSelector } = themesIn(config);

  const isThemeRoot = (within: string[]) => fullSelectors(within).every((selector) => ROOT.test(selector) || isThemeSelector(selector) || ROOT.test(bareSelector(selector) || ':root'));
  // A custom property of a component's own is worth something if there is one place that sets it.
  const locals = new Map<string, Map<string, string>>();
  const ambiguous = new Set<string>();
  const places = new Map<string, string>();
  for (const declaration of [...styles.alongside, ...styles.declarations]) {
    const { property, value, file, within, context } = declaration;
    if (!property.startsWith('--')) continue;
    if (tokens.has(property)) {
      // A token a component sets for itself is another color there.
      if (within.length && !isThemeRoot(within)) ambiguous.add(property);
      continue;
    }
    const place = [file, ...within.map(bareSelector).filter(Boolean)].join(' | ');
    const where = themesOf(declaration);
    if (!where || isElsewhere(declaration) || context.some((rule) => /^(?:media|container)/.test(rule) && !/prefers-color-scheme/.test(rule))) {
      ambiguous.add(property);
      continue;
    }
    if ((places.get(property) ?? place) !== place) ambiguous.add(property);
    places.set(property, place);
    if (!locals.has(property)) locals.set(property, new Map());
    for (const theme of where) locals.get(property)!.set(theme, value);
  }

  let inDoubt = false;
  /** A value with a component's own properties filled in, or undefined where one can't be told. */
  const fill = (value: string, theme: string, depth = 0): string | undefined => {
    // Properties that refer to each other in a loop, or nest deeper than anyone writes on purpose, can't be told.
    if (depth > 6) return undefined;
    let unknown = false;
    const filled = value.replace(/var\(\s*(--[\w-]+)\s*(,(?:[^()]|\([^()]*\))*)?\)/g, (whole, name: string, fallback?: string) => {
      if (tokens.has(name)) {
        // Something sets it for itself, which may be what this is in.
        if (ambiguous.has(name)) inDoubt = true;
        return whole;
      }
      const own = !ambiguous.has(name) ? (locals.get(name)?.get(theme) ?? locals.get(name)?.get(base)) : undefined;
      if (own !== undefined) {
        const inner = fill(own, theme, depth + 1);
        if (inner === undefined) unknown = true;
        return inner ?? whole;
      }
      // Set by something, somewhere; or by nothing, and then the fallback is what shows.
      if (ambiguous.has(name) || styles.declared.has(name) || !fallback || [...styles.prefixes].some((prefix) => name.startsWith(prefix))) {
        unknown = true;
        return whole;
      }
      return fallback.slice(1).trim();
    });
    return unknown ? undefined : filled;
  };
  const lightness = (value: string, theme: string) => {
    const filled = fill(value, theme);
    return filled === undefined ? undefined : luminance(resolver.resolveValue(filled, theme).value);
  };

  const elements = new Map<string, Element>();
  const order: { element: Element; side: 'color' | 'background'; declaration: StyleDeclaration; where: string[]; rank: number }[] = [];
  for (const declaration of styles.declarations) {
    const side = declaration.property === 'color' ? 'color' : /^background(?:-color)?$/.test(declaration.property) ? 'background' : undefined;
    if (!side || declaration.within.length === 0 || isElsewhere(declaration)) continue;
    if (declaration.context.some((rule) => !/^(?:layer|supports|mixin|media \(prefers-color-scheme|scope)/.test(rule))) continue;
    const where = themesOf(declaration);
    for (const full of fullSelectors(declaration.within)) {
      const selector = bareSelector(full);
      const key = `${declaration.file} | ${selector}`;
      if (!elements.has(key)) elements.set(key, { selector, color: new Map(), background: new Map() });
      // A theme's own rule is for fewer things, so it comes after.
      order.push({ element: elements.get(key)!, side, declaration, where: where ?? [], rank: where?.length === themes.length ? 0 : 1 });
      if (!where) for (const theme of themes) order.push({ element: elements.get(key)!, side, declaration: { ...declaration, value: '' }, where: [theme], rank: 2 });
    }
  }
  for (const { element, side, declaration, where } of order.sort((a, b) => a.rank - b.rank)) {
    for (const theme of where) element[side].set(theme, { value: declaration.value, declaration });
  }

  /** The element and what it's a state or a kind of, the plainest last. */
  const lineage = (file: string, selector: string): Element[] => {
    const found: Element[] = [];
    for (let at = selector; at; ) {
      const element = elements.get(`${file} | ${at}`);
      if (element) found.push(element);
      const cut = at.replace(STATE, '');
      if (cut === at || /[\s>+~]$/.test(cut)) break;
      at = cut;
    }
    return found;
  };

  /** What a rule changes besides colors of its own, so that it's seen even where they're the same. */
  const ALSO = /^(?:color|border|outline|box-shadow|opacity|text-decoration|transform|filter|font-weight|fill|stroke|translate|scale|--)/;
  const hexOf = (value: string | undefined, theme: string) => {
    const filled = value === undefined ? undefined : fill(value, theme);
    const resolved = filled === undefined ? undefined : resolver.resolveValue(filled, theme).value;
    return resolved !== undefined && luminance(resolved) !== undefined ? colorKey(resolved) : undefined;
  };

  /** The classes that more than one selector colors, which may be setting the same thing again. */
  const colored = new Map<string, Set<string>>();
  for (const [key, { selector, color, background }] of elements) {
    if (!color.size && !background.size) continue;
    for (const [name] of (selector.split(/[\s>+~]+/).at(-1) ?? '').matchAll(/\.[\w-]+/g)) {
      colored.set(name, (colored.get(name) ?? new Set()).add(key));
    }
  }
  /** Colored from elsewhere too, by a selector that isn't one of the element's own. */
  const isSetElsewhere = (key: string, element: Element, file: string) => {
    const own = new Set([key, ...lineage(file, element.selector).map(({ selector }) => `${file} | ${selector}`)]);
    const names = [...(element.selector.split(/[\s>+~]+/).at(-1) ?? '').matchAll(/\.[\w-]+/g)].map(([name]) => name);
    return names.some((name) =>
      [...(colored.get(name) ?? [])].some((other) => {
        if (own.has(other)) return false;
        const last = other.split(' | ')[1]!.split(/[\s>+~]+/).at(-1)!;
        // About everything this is, or more of it, and not about another kind of it.
        const states = last.match(/::?[\w-]+|\[[^\]]*\]/g) ?? [];
        const kinds = last.match(/\.[\w-]+/g) ?? [];
        return names.every((each) => last.includes(each)) && kinds.length === names.length && states.every((state) => element.selector.includes(state));
      }),
    );
  };

  /** What text with no background of its own may be on: the surfaces that go from light to dark, or back. */
  const surfaces = [...tokens].filter((name) => {
    if (roleOfToken(name) !== 'background' || stateOfToken(name)) return false;
    const all = config.themes.map((theme) => ({ dark: isDark(theme), light: luminance(resolver.resolve(name, theme.name).value) }));
    return all.every(({ dark, light }) => light !== undefined && (dark ? light <= 0.05 : light >= 0.85));
  });

  const findings: Finding[] = [];
  const seen = new Set<string>();
  /** Colored text that can't be read on any of the surfaces in some theme, and can on all of them in the base. */
  const onPages = (element: Element, file: string, all: Element[]) => {
    const own = element.color.get(base);
    if (surfaces.length < 2 || !own || all.some(({ background }) => background.size) || seen.has(`${file}:${own.declaration.line}`)) return;
    // Text named for a fill, a class that's there to be a color, or a document of its own.
    if (/-(?:on|invert|inverse|contrast)(?=[-,)\s])|-invert-/.test(own.value) || COLOR_CLASS.test(element.selector) || file.endsWith('.html')) return;
    if (own.declaration.disabled || own.declaration.siblings.some(({ property }) => /^background/.test(property))) return;
    const inTheme = themes.map((theme) => {
      const text = element.color.get(theme);
      const light = text && lightness(text.value, theme);
      const ratios = light === undefined ? [] : surfaces.map((name) => contrast(light, luminance(resolver.resolve(name, theme).value)!));
      return { theme, ratios };
    });
    if (inTheme.some(({ ratios }) => ratios.length === 0)) return;
    const value = resolver.resolveValue(fill(own.value, base) ?? own.value, base).value;
    const inBase = inTheme[0]!;
    const lost = inTheme.slice(1).find(({ ratios }) => Math.max(...ratios) < READABLE);
    // Gray or near-black text may be on a light fill. A color that's read on light pages was made for them.
    const depth = luminance(value) ?? 0;
    if (!lost || Math.min(...inBase.ratios) < LEGIBLE || isNeutral(value) || depth < 0.03 || depth > 0.9) return;
    seen.add(`${file}:${own.declaration.line}`);
    const { property, line, endLine } = own.declaration;
    findings.push({
      rule: THEME_CONTRAST,
      severity: 'warning',
      property,
      value: own.value,
      message:
        `${element.selector} has ${own.value} text, which is ${Math.min(...inBase.ratios).toFixed(2)}:1 or more on every surface in ${base} and ` +
        `${Math.max(...lost.ratios).toFixed(2)}:1 at most in ${lost.theme}, where it can't be read unless it's on something else.`,
      file,
      line,
      endLine,
      cause: `${THEME_CONTRAST} ${own.value}`,
      values: {},
      chain: [],
      suggestions: [],
      pairedWith: [],
      restated: [],
    });
  };
  for (const [key, element] of elements) {
    const file = key.split(' | ')[0]!;
    if (EXEMPT.test(element.selector)) continue;
    const all = lineage(file, element.selector);
    // A state that looks like the thing itself.
    if (all.length > 1 && /:hover$|:active$|[.-](?:active|selected|hover|is-[\w-]+)$|\[aria-(?:selected|pressed|current|checked)[^\]]*\]$/.test(element.selector)) {
      const rest = all[1]!;
      const isSame = (theme: string) => {
        const [one, two] = [element.background.get(theme), rest.background.get(theme)].map((found) => hexOf(found?.value, theme));
        return one === undefined || two === undefined ? undefined : one === two;
      };
      const same = themes.map((theme) => ({ theme, is: isSame(theme) }));
      const gone = same.filter(({ is }) => is).map(({ theme }) => theme);
      const own = element.background.get(gone[0] ?? base)?.declaration;
      const also = own?.siblings.some(({ property }) => ALSO.test(property));
      if (own && !also && gone.length && gone.length < themes.length && same.every(({ is }) => is !== undefined) && !own.disabled && !seen.has(`${file}:${own.line}`)) {
        seen.add(`${file}:${own.line}`);
        findings.push({
          rule: THEME_CONTRAST,
          severity: 'warning',
          property: own.property,
          value: own.value,
          message: `${element.selector} has the background ${rest.selector} already has in ${gone.join(' and ')}, so the state can't be seen there.`,
          file,
          line: own.line,
          endLine: own.endLine,
          cause: `${THEME_CONTRAST} ${file}:${own.line}`,
          values: {},
          chain: [],
          suggestions: [],
          pairedWith: [],
          restated: [],
        });
      }
    }
    inDoubt = false;
    const side = (which: 'color' | 'background', theme: string) => all.map((each) => each[which].get(theme)).find(Boolean);
    const ratios = themes.map((theme) => {
      const [text, surface] = [side('color', theme), side('background', theme)];
      const [a, b] = [text && lightness(text.value, theme), surface && lightness(surface.value, theme)];
      return { theme, text, surface, ratio: a === undefined || b === undefined ? NaN : contrast(a, b) };
    });
    if (ratios.some(({ ratio }) => Number.isNaN(ratio))) {
      onPages(element, file, all);
      continue;
    }
    const lost = [...ratios].sort((a, b) => a.ratio - b.ratio)[0]!;
    const best = [...ratios].sort((a, b) => b.ratio - a.ratio)[0]!;
    // The theme it was made in was looked at: what's faint there is so by choice, or set some other way.
    if (lost.theme === base || lost.ratio >= READABLE || best.ratio < LEGIBLE) continue;

    const own = (element.color.get(lost.theme) ?? element.background.get(lost.theme))!.declaration;
    const { property, value, line, endLine } = own;
    if (seen.has(`${file}:${line}`)) continue;
    const path = relative(config.root ?? process.cwd(), file).split(sep).join('/');
    if (own.disabled || isAllowed(config.allow ?? [], { rule: THEME_CONTRAST, file: path, value })) continue;
    seen.add(`${file}:${line}`);
    const together = element.color.has(lost.theme) && element.background.has(lost.theme);
    findings.push({
      rule: THEME_CONTRAST,
      severity: together && !inDoubt && !isSetElsewhere(key, element, file) ? 'error' : 'warning',
      property,
      value,
      message:
        `${element.selector} has ${lost.text!.value} text on ${lost.surface!.value}, which is ${best.ratio.toFixed(2)}:1 in ` +
        `${best.theme} and ${lost.ratio.toFixed(2)}:1 in ${lost.theme}, where it can't be read.` +
        (together ? '' : ` One of the two comes from ${all.at(-1)!.selector}.`),
      file,
      line,
      endLine,
      cause: `${THEME_CONTRAST} ${file}:${line}`,
      values: Object.fromEntries(ratios.map(({ theme, ratio }) => [theme, `${ratio.toFixed(2)}:1`])),
      chain: [],
      suggestions: [],
      pairedWith: [lost.text!.value, lost.surface!.value],
      restated: [],
    });
  }
  return findings;
}
