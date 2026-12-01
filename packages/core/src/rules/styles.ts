import { relative, sep } from 'node:path';
import valueParser, { type Node } from 'postcss-value-parser';
import { isAllowed } from '../allow.js';
import { colorKey, isShade, isThemeableColor } from '../color.js';
import { normalize, ROOT, selectorsOf, type ThemeLayers } from '../css-vars.js';
import { NAMED_COLORS } from '../named-colors.js';
import { findHues, isPaletteColor } from '../palette.js';
import { kebab } from '../match.js';
import { ThemeResolver } from '../resolve.js';
import { roleOfProperty, roleOfToken, stateOfToken, suits, type Role } from '../roles.js';
import { commonPrefix, measure, SCALE_LABEL, Scales, scalesOf } from '../scales.js';
import type { StyleDeclaration, Styles } from '../styles.js';
import type { Finding, OffplumbConfig, Report, ScaleName, Severity } from '../types.js';

export const RAW_COLOR = 'raw-color';
export const PRIMITIVE_COLOR = 'primitive-color';
export const OFF_SCALE = 'off-scale';
export const WRONG_SCALE = 'wrong-scale';
export const UNKNOWN_TOKEN = 'unknown-token';

// Not `mask`, which only reads a color's alpha.
const COLOR_PROPERTY =
  /^(?:color|background(?:-color|-image)?|border(?:-\w+)*(?:-color)?|outline(?:-color)?|fill|stroke|box-shadow|text-shadow|filter|caret-color|accent-color|text-decoration(?:-color)?|text-emphasis-color|column-rule(?:-color)?|stop-color|flood-color|scrollbar-color)$/;

/** Where a translucent black or white is light and shadow, not a color of its own. */
const OVERLAY = /^(?:box-shadow|text-shadow|filter|backdrop-filter|background-image|--.*(?:shadow|gradient|overlay|highlight).*)$/i;

/** The six hues a color wheel goes through, however they're written. */
const PURE_HUES =
  /#(?:f00|ff0|0f0|0ff|00f|f0f|ff0000|ffff00|00ff00|00ffff|0000ff|ff00ff)\b|\b(?:red|yellow|lime|cyan|aqua|blue|magenta|fuchsia)\b|rgb\(\s*(?:255|0)[\s,]+(?:255|0)[\s,]+(?:255|0)\s*\)/gi;

const BLACK_OR_WHITE = /^(?:#0{3}|#0{6}|#f{3}|#f{6}|black|white)$/i;

/** A rule that sets this many tokens again is a theme, whatever it's called. */
const THEME_SIZE = 6;

const COLOR_CALL = /^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)$/i;
const KEYWORD_PARENT = /^(?:var|url|env|attr|calc|min|max|clamp|light-dark)$/i;

/** Values that mean "none" or "a hairline" rather than a step on a scale. */
const isTrivial = (scale: ScaleName, amount: number) => {
  if (amount === 0) return true;
  if (scale === 'space' || scale === 'radius') return Math.abs(amount) === 1;
  if (scale === 'lineHeight') return amount === 1;
  // A small one only orders a component's own parts.
  if (scale === 'zIndex') return Math.abs(amount) < 10;
  return false;
};

/** Which kind of number each scale is made of. */
const KIND: Partial<Record<ScaleName, 'length' | 'time' | 'number'>> = {
  space: 'length',
  radius: 'length',
  fontSize: 'length',
  iconSize: 'length',
  fontWeight: 'number',
  lineHeight: 'number',
  duration: 'time',
  zIndex: 'number',
};

const unique = <T>(items: T[]) => [...new Set(items)];
const either = (names: string[]) => names.join(' or ');

/** Checks component styles against the tokens. */
export function checkStyles(
  styles: Styles,
  layers: ThemeLayers,
  config: OffplumbConfig,
): { findings: Finding[]; stats: Report['stats']['styles'] } {
  const base = config.themes[0]!.name;
  const themes = config.themes.map((theme) => theme.name);
  const resolver = new ThemeResolver(layers, base);
  const names = new Set([...layers.values()].flatMap((layer) => [...layer.keys()]));
  const scales = new Scales(names, resolver, base, config.scales, config.rem);
  const allow = config.allow ?? [];

  const valuesOf = (name: string) =>
    Object.fromEntries(themes.map((theme) => [theme, resolver.resolve(name, theme).value]));
  const moves = (name: string) => new Set(Object.values(valuesOf(name))).size > 1;
  // A token another theme sets has been chosen for it, even when it comes to the same color.
  const isSetAgain = (name: string) =>
    themes.slice(1).some((theme) => {
      const own = layers.get(theme)?.get(name);
      return own && own !== layers.get(base)?.get(name);
    });
  const hues = findHues(names);
  const isPrimitive = (name: string) =>
    isPaletteColor(name, hues, config.palette) &&
    !isSetAgain(name) &&
    !!resolver.declaration(name, base) && !resolver.declaration(name, base)!.value.includes('var(');

  // The tokens a literal color most likely meant, the ones that change with the theme first.
  const byColor = new Map<string, string[]>();
  for (const name of names) {
    const value = resolver.resolve(name, base).value;
    if (!isThemeableColor(value)) continue;
    const key = colorKey(value);
    byColor.set(key, [...(byColor.get(key) ?? []), name]);
  }
  const rank = (name: string, role?: Role) =>
    suits(name, role) * 2 + Number(moves(name)) * 2 + Number(name.includes('semantic'));
  const colored = (color: string) => byColor.get(colorKey(color)) ?? [];
  /** The tokens with this color that are for this, the best first. */
  const tokensFor = (color: string, role?: Role) =>
    colored(color)
      .filter((name) => suits(name, role) >= 0)
      .sort((a, b) => rank(b, role) - rank(a, role));
  const themedFor = (color: string, role?: Role) => tokensFor(color, role).filter(moves);
  /** A token with the color that's for something else, to say why it isn't the answer. */
  const misfit = (color: string, role?: Role) => {
    const name = colored(color).filter(moves).sort((a, b) => rank(b) - rank(a))[0];
    if (!name) return '';
    const own = roleOfToken(name);
    const state = stateOfToken(name);
    const why = own && role && own !== role ? `a ${own} token` : state ? `for the ${state} state` : '';
    return why && ` ${name} has the same value today, but it's ${why}.`;
  };

  // A component that says what it is in a theme follows the theme by itself.
  const themed = [
    ...new Set(config.themes.flatMap(selectorsOf).map((selector) => selector.replace(/^(?::root|html)(?=.)/, ''))),
  ].filter((selector) => !ROOT.test(selector));
  const isThemed = ({ context, within }: StyleDeclaration) =>
    context.some((rule) => /prefers-color-scheme|^mixin (?:where-)?(?:light|dark)\b/.test(rule)) ||
    within.some((rule) => themed.some((selector) => normalize(rule).includes(selector)));
  const placeOf = ({ file, property, within }: StyleDeclaration) => {
    const bare = within.map((rule) => themed.reduce((left, selector) => left.replaceAll(selector, ''), normalize(rule)));
    return [file, property, ...bare.map((rule) => rule.replace(/&/g, '').trim()).filter(Boolean)].join(' | ');
  };
  const handled = new Set(styles.declarations.filter(isThemed).map(placeOf));

  const tokenPrefix = commonPrefix([...names]);
  const prefixes = [...styles.prefixes];
  const known = (name: string) =>
    names.has(name) || styles.declared.has(name) || prefixes.some((prefix) => name.startsWith(prefix));

  /** The names a token goes by on the way to its value. One that's worked out from others stops there. */
  const aliasesFrom = (name: string): string[] => {
    const chain = [name];
    for (;;) {
      const next = resolver.declaration(chain.at(-1)!, base)?.value.match(/^var\(\s*(--[\w-]+)/)?.[1];
      if (!next || chain.includes(next)) return chain;
      chain.push(next);
    }
  };

  const findings: Finding[] = [];
  const stats = { checked: 0, errors: 0, warnings: 0, allowed: 0 };

  const checkOne = (declaration: StyleDeclaration) => {
    const { property, value, file, line, endLine, context } = declaration;
    const path = relative(config.root ?? process.cwd(), file).split(sep).join('/');
    const parsed = valueParser(value);
    let checked = false;
    let worst: Severity | 'allowed' | undefined;
    const reported = new Set<string>();

    const report = (
      rule: string,
      severity: Severity,
      written: string,
      message: string,
      extra: Partial<Pick<Finding, 'values' | 'chain' | 'suggestions'>> = {},
      name?: string,
    ) => {
      checked = true;
      if (reported.has(`${rule} ${written}`)) return;
      reported.add(`${rule} ${written}`);
      if (isAllowed(allow, { rule, file: path, value: written, name })) {
        worst ??= 'allowed';
        return;
      }
      if (worst !== 'error') worst = severity;
      findings.push({
        rule,
        severity,
        property,
        value: written,
        message,
        file,
        line,
        endLine,
        token: name,
        values: {},
        chain: [],
        suggestions: [],
        pairedWith: [],
        restated: [],
        ...extra,
      });
    };

    /** Every `var()` in the value, with its fallback if it has one. */
    const references: { name: string; hasFallback: boolean; switches: boolean; whole: boolean }[] = [];
    const collect = (nodes: Node[], switches: boolean, whole: boolean) => {
      for (const node of nodes) {
        if (node.type !== 'function') continue;
        if (node.value.toLowerCase() !== 'var') {
          collect(node.nodes, switches || node.value.toLowerCase() === 'light-dark', false);
          continue;
        }
        const name = node.nodes.find((part) => part.type === 'word')?.value;
        const comma = node.nodes.findIndex((part) => part.type === 'div');
        if (name) references.push({ name, hasFallback: comma !== -1, switches, whole });
        // The fallback of a token that's there is never used.
        if (comma !== -1 && !(name && names.has(name))) collect(node.nodes.slice(comma + 1), switches, whole);
      }
    };
    collect(parsed.nodes, false, true);

    // --- unknown-token
    for (const { name, hasFallback, whole } of references) {
      if (known(name)) {
        checked = true;
      } else if (!hasFallback) {
        const near = closest(name, names);
        // Handing on a setting that isn't there is the same as not handing it on.
        const handsOn = property.startsWith('--') && parsed.nodes.length === 1 && whole;
        if (handsOn && !near && !(tokenPrefix && name.startsWith(tokenPrefix))) continue;
        report(
          UNKNOWN_TOKEN,
          'error',
          `var(${name})`,
          `${name} isn't declared anywhere, so ${property} gets no value from it.` +
            (near ? ` Did you mean ${near}?` : ''),
          { suggestions: near ? [near] : [] },
          name,
        );
      }
    }

    // --- raw-color, and primitive-color
    // Setting a token again for a page or a theme is theming, not styling.
    const setsToken =
      names.has(property) &&
      (declaration.selectors.some((selector) => ROOT.test(selector) || themed.includes(normalize(selector))) ||
        (declaration.onlyCustom && declaration.sets.filter((name) => names.has(name)).length >= THEME_SIZE));
    // `--dark: #000` beside `--light: #fff` is one for each theme.
    const namesTheme = property.startsWith('--') && /-(?:light|dark)(?:-|$)/.test(kebab(property));
    if (!setsToken && !namesTheme && (COLOR_PROPERTY.test(property) || property.startsWith('--'))) {
      const mixes = /color-mix\(/i.test(value);
      const isWheel = /gradient\(/i.test(value) && (value.match(PURE_HUES) ?? []).length >= 4;
      const flagRaw = (written: string) => {
        // Every hue, for picking one; and a fade to or from black or white.
        if (isWheel) return;
        if (/gradient\([^;]*\btransparent\b/i.test(value) && BLACK_OR_WHITE.test(written)) return;
        if (!isThemeableColor(written) && !NAMED_COLORS.has(written.toLowerCase())) return;
        const role = roleOfProperty(property);
        const themed = themedFor(written, role);
        const any = (themed.length ? themed : tokensFor(written, role)).slice(0, 3);
        report(
          RAW_COLOR,
          // A shadow's black does its job in every theme, and there may be no token for it.
          OVERLAY.test(property) && any.length === 0 && (isShade(written) || (mixes && BLACK_OR_WHITE.test(written)))
            ? 'warning'
            : 'error',
          written,
          `${property} has the color ${written} written in, so it can't follow the theme or a ` +
            `change to the palette. ` +
            (any.length
              ? `The same color is ${either(any)}.`
              : colored(written).length
                ? `No ${role ? `${role} ` : ''}token that follows the theme has this color.${misfit(written, role)}`
                : `No token has this color.`),
          { suggestions: any },
        );
      };
      const walk = (nodes: Node[]) => {
        for (const node of nodes) {
          if (node.type === 'function') {
            if (COLOR_CALL.test(node.value)) {
              const hasReference = valueParser.stringify(node.nodes).includes('var(');
              if (!hasReference) flagRaw(valueParser.stringify(node));
            } else if (!KEYWORD_PARENT.test(node.value)) walk(node.nodes);
          } else if (node.type === 'word') {
            if (node.value.startsWith('#')) flagRaw(node.value);
            // A bare word in a custom property could be anything, so only a whole value counts.
            else if (NAMED_COLORS.has(node.value.toLowerCase())) {
              if (!property.startsWith('--') || value === node.value) flagRaw(node.value);
            }
          }
        }
      };
      walk(parsed.nodes);

      if (themes.length > 1 && !isThemed(declaration) && !handled.has(placeOf(declaration))) {
        const overlays = OVERLAY.test(property) || /gradient\(/.test(value);
        for (const { name, switches } of references) {
          // `light-dark()` takes one color for each theme.
          if (switches) continue;
          // A static alias is the theme rule's to report, once, where it's declared.
          if (!isPrimitive(name) || moves(name)) continue;
          const color = resolver.resolve(name, base).value;
          if (!isThemeableColor(color) || (overlays && isShade(color))) continue;
          // `.text-blue` is there to be blue.
          const hue = kebab(name).split('-').at(-1)!;
          if (declaration.within.some((rule) => new RegExp(`[.-]${hue}(?![a-z])`, 'i').test(rule))) continue;
          const role = roleOfProperty(property);
          // White on a colored fill is white in any theme.
          const isText = role === 'text' || /^(?:fill|stroke)$|^--.*-color$/.test(kebab(property)) && !role;
          if (isText && colorKey(color) === colorKey('#ffffff')) continue;
          const themed = themedFor(color, role).filter((token) => token !== name).slice(0, 3);
          report(
            PRIMITIVE_COLOR,
            'error',
            `var(${name})`,
            `${property} uses ${name} directly. It is ${color} in every theme, so this can't follow ` +
              `the theme.` + (themed.length ? ` Did you mean ${either(themed)}?` : misfit(color, role)),
            { suggestions: themed, values: valuesOf(name), chain: [name] },
            name,
          );
        }
      }
    }

    // --- off-scale, and wrong-scale
    const expected = scalesOf(property).filter((scale) => scales.on(scale).length > 0);
    if (expected.length && !context.some((rule) => /prefers-reduced-motion/.test(rule))) {
      for (const { name, whole } of references) {
        // Part of a sum is there for its size: half a radius is how far text clears a corner.
        if (!whole) continue;
        const chain = aliasesFrom(name);
        const on = unique(chain.flatMap((step) => scales.of(step)));
        if (on.length === 0) continue;
        checked = true;
        if (on.some((scale) => scalesOf(property).includes(scale))) continue;
        // A box-shadow is made of lengths, so a token of another scale belongs inside one.
        if (property === 'box-shadow') continue;
        const { value: resolved } = resolver.resolve(name, base);
        const same = expected.flatMap((scale) => scales.matching(scale, resolved).map((token) => token.name));
        report(
          WRONG_SCALE,
          'error',
          `var(${name})`,
          `${property} uses ${name}, which is a ${either(on.map((scale) => SCALE_LABEL[scale]))} token` +
            (chain.length > 1 ? ` (${chain.join(' → ')})` : '') +
            `. The value may look right today, but changing that scale would change this too. ` +
            (same.length
              ? `The ${SCALE_LABEL[expected[0]!]} token with the same value is ${either(same)}.`
              : `Use a ${either(expected.map((scale) => SCALE_LABEL[scale]))} token.`),
          { suggestions: same, chain },
          name,
        );
      }

      for (const node of parsed.nodes) checkLiteral(node, expected);

      if (expected.includes('shadow') && references.length === 0 && value !== 'none') {
        const same = scales.matching('shadow', value).map((token) => token.name);
        if (same.length) {
          report(
            OFF_SCALE,
            'error',
            value,
            `${property} writes out the value of ${either(same)}. Use the token.`,
            { suggestions: same },
          );
        }
      }
    }

    function checkLiteral(node: Node, on: ScaleName[]) {
      if (node.type !== 'word' && !(node.type === 'function' && node.value === 'cubic-bezier')) return;
      const written = valueParser.stringify(node);
      const size = measure(written, config.rem);
      const fits = on.filter((scale) =>
        scale === 'easing' ? node.type === 'function' : size && size.kind === KIND[scale],
      );
      const [first] = fits;
      if (!first || (size && isTrivial(first, size.amount))) return;
      checked = true;

      const labels = either(fits.map((scale) => SCALE_LABEL[scale]));
      const same = fits.flatMap((scale) => scales.matching(scale, written).map((token) => token.name));
      if (same.length) {
        const negative = written.startsWith('-') && first !== 'zIndex';
        const use = negative ? `calc(-1 * var(${same[0]}))` : either(same);
        // With tokens from two scales at one value, which is right depends on what this is.
        const pick = new Set(same.flatMap((name) => scales.of(name))).size > 1 ? ', whichever this is' : '';
        report(
          OFF_SCALE,
          'error',
          written,
          `${property} has ${written} written in, which is the value of ${either(same)}. ` +
            `It won't move when the token does. Use ${use}${pick}.`,
          { suggestions: same },
        );
        return;
      }
      // An endless animation's pace is its own, not a step on the scale for transitions.
      if (first === 'duration' && property.startsWith('animation')) return;
      const near = scales.nearest(first, written);
      report(
        OFF_SCALE,
        'warning',
        written,
        `${property} is ${written}, which isn't on the ${labels} scale.` +
          (near ? ` The nearest is ${near.name} (${near.value}).` : ''),
        { suggestions: near ? [near.name] : [] },
      );
    }

    if (!checked) return;
    stats.checked++;
    if (worst === 'error') stats.errors++;
    else if (worst === 'warning') stats.warnings++;
    else if (worst === 'allowed') stats.allowed++;
  };

  styles.declarations.forEach(checkOne);
  return { findings, stats };
}

/** The declared name a misspelled or half-remembered one was probably meant to be. */
function closest(name: string, names: Set<string>): string | undefined {
  // Every word is there, in order, with some left out: `--line-height-tight` for `--font-line-height-tight`.
  const words = name.slice(2).split('-');
  const longer = [...names].filter((candidate) => {
    const theirs = candidate.slice(2).split('-');
    let next = 0;
    for (const word of theirs) if (word === words[next]) next++;
    return next === words.length;
  });
  if (words.length > 1 && longer.length) return longer.sort((a, b) => a.length - b.length)[0];

  const limit = Math.max(2, Math.floor(name.length / 6));
  let best: string | undefined;
  let bestDistance = limit + 1;
  for (const candidate of names) {
    if (Math.abs(candidate.length - name.length) >= bestDistance) continue;
    const found = distance(name, candidate);
    if (found < bestDistance) [best, bestDistance] = [candidate, found];
  }
  return best;
}

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + Number(a[i - 1] !== b[j - 1]));
    }
    row = next;
  }
  return row[b.length]!;
}
