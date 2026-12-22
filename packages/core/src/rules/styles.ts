import { relative, sep } from 'node:path';
import valueParser, { type Node } from 'postcss-value-parser';
import { isAllowed } from '../allow.js';
import { alphaOf, colorKey, contrast, isBright, isNeutral, isShade, isThemeableColor, luminance, showsOnBoth, withoutAlpha } from '../color.js';
import { canonical, normalize, ROOT, selectorsOf, type ThemeLayers } from '../css-vars.js';
import { NAMED_COLORS } from '../named-colors.js';
import { findHues, isPaletteColor } from '../palette.js';
import { kebab } from '../match.js';
import { ThemeResolver } from '../resolve.js';
import { isDark, pickScheme } from '../scheme.js';
import { themesIn } from '../themes.js';
import { isForAThing, prefixesOf, roleOfProperty, roleOfToken, stateOfToken, suits, type Role } from '../roles.js';
import { commonPrefix, measure, SCALE_LABEL, Scales, scalesOf, scalesOfOwn } from '../scales.js';
import type { StyleDeclaration, Styles } from '../styles.js';
import type { Finding, OffplumbConfig, Report, ScaleName, Severity } from '../types.js';

export const RAW_COLOR = 'raw-color';
export const PRIMITIVE_COLOR = 'primitive-color';
export const OFF_SCALE = 'off-scale';
export const WRONG_SCALE = 'wrong-scale';
export const UNKNOWN_TOKEN = 'unknown-token';
export const WRONG_ROLE = 'wrong-role';

// Not `mask`, which only reads a color's alpha.
const COLOR_PROPERTY =
  /^(?:color|-webkit-text-fill-color|-webkit-text-stroke(?:-color)?|background(?:-color|-image)?|border(?:-\w+)*(?:-color)?|outline(?:-color)?|fill|stroke|box-shadow|text-shadow|filter|caret-color|accent-color|text-decoration(?:-color)?|text-emphasis-color|column-rule(?:-color)?|stop-color|flood-color|scrollbar-color)$/;

/** Where a translucent black or white is light and shadow, not a color of its own. */
const OVERLAY = /^(?:box-shadow|text-shadow|filter|backdrop-filter|background-image|--.*(?:shadow|gradient|overlay|highlight).*)$/i;

/** The six hues a color wheel goes through, however they're written. */
const PURE_HUES =
  /#(?:f00|ff0|0f0|0ff|00f|f0f|ff0000|ffff00|00ff00|00ffff|0000ff|ff00ff)\b|\b(?:red|yellow|lime|cyan|aqua|blue|magenta|fuchsia)\b|rgb\(\s*(?:255|0)[\s,]+(?:255|0)[\s,]+(?:255|0)\s*\)/gi;

/** One of the six hues as a screen has it. */
const PURE = new RegExp(`^(?:${PURE_HUES.source.replaceAll('\\b', '')})$`, 'i');

const PLAIN = new Set(['#000000', '#ffffff'].map(colorKey));

/** Colors that stand for something, whatever the theme. */
const FIXED = /(?:^|[.\s-])(?:charts?|brands?|logo|avatar|swatch|mockup|rainbow)(?![a-z])/i;

/** A syntax highlighter's theme (Prism, highlight.js, Shiki), which is a palette of its own. */
const SYNTAX = /\.(?:token|hljs(?:-[\w-]+)?|shiki|prism|line-numbers(?:-rows)?)(?![\w-])|\[class\*=["']?language-/i;

/** A class that's there to be a color: `.text-gray-dark`, `.has-background-white-ter`. */
const COLOR_CLASS = /[.-](?:black|white|gr[ea]y|dark|light)(?:-\w+)?(?![\w-])/i;

const BLACK_OR_WHITE = /^(?:#0{3}|#0{6}|#f{3}|#f{6}|black|white)$/i;

/** A rule that sets this many tokens again is a theme, whatever it's called. */
const THEME_SIZE = 6;

/** The browser's own colors, which know nothing of the system's themes. */
const SYSTEM_COLOR =
  /^(?:AccentColor(?:Text)?|ActiveText|Button(?:Border|Face|Text)|Canvas(?:Text)?|Field(?:Text)?|GrayText|Highlight(?:Text)?|LinkText|Mark(?:Text)?|SelectedItem(?:Text)?|VisitedText)$/i;

/** Chrome's ring, which is a color only in an outline. */
const isSystemColor = (written: string, property: string) =>
  SYSTEM_COLOR.test(written) || (/^outline/.test(property) && /^-webkit-focus-ring-color$/i.test(written));

const EASING_WORD = /^ease(?:-in)?(?:-out)?$/i;

const COLOR_CALL = /^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)$/i;
const KEYWORD_PARENT = /^(?:var|url|env|attr|calc|min|max|clamp)$/i;

/** Values that mean "none" or "a hairline" rather than a step on a scale. */
const isTrivial = (scale: ScaleName, amount: number) => {
  if (amount === 0) return true;
  if (scale === 'space' || scale === 'radius') return Math.abs(amount) === 1;
  if (scale === 'lineHeight') return amount === 1;
  // A small one only orders a component's own parts.
  if (scale === 'zIndex') return Math.abs(amount) < 100;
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

/** More missing names than this are a file that isn't listed. */
const MANY = 10;

/** How many values say what a project's habit is. */
const ENOUGH = 3;
const PLENTY = 10;

/** Below this, text can't be read. */
const READABLE = 3;
/** The contrast text needs. */
const LEGIBLE = 4.5;

/** As light as a page in a light theme, and as dark as one in a dark one. */
const PALE = 0.7;
const DEEP = 0.1;

/** How many times as many tokens as values written in make one that's written in a slip. */
const MOSTLY = 3;
/** How many times as many sizes of a file's own as sizes on the scale make the file's scale its own. */
const OWN = 2;

/** A dark theme's page. */
const DARK_PAGE = 0.006;

/** More declarations than anyone writes in one file. */
const BUNDLE = 5000;

const NONE = { tokens: 0, written: 0 };

const SCALES = Object.keys(SCALE_LABEL) as ScaleName[];

const unique = <T>(items: T[]) => [...new Set(items)];
const either = (names: string[]) => names.join(' or ');

const isText = (property: string, role?: Role) =>
  role === 'text' || (!role && /^(?:fill|stroke)$|^--.*-color$/.test(kebab(property)));

const isFaint = ({ property, value }: { property: string; value: string }) =>
  property === 'opacity' && parseFloat(value) < (value.endsWith('%') ? 100 : 1);

/** How many pixels a rem is, where the page says so outright. */
function rootSize(declarations: StyleDeclaration[]): number | undefined {
  const sizes = declarations.flatMap(({ property, value, selectors, context }) => {
    if (property !== 'font-size' || context.length || !selectors.some((selector) => /^(?::root|html)$/.test(selector.trim()))) return [];
    const [, amount, unit] = value.match(/^([\d.]+)(px|%)$/) ?? [];
    return amount ? [unit === '%' ? (parseFloat(amount) / 100) * 16 : parseFloat(amount)] : [];
  });
  return new Set(sizes).size === 1 ? sizes[0] : undefined;
}

const tidy = (value: string) => value.replace(/\s+/g, ' ').trim().toLowerCase();

/** The colors in a value, with its tokens looked up. */
function colorsIn(value: string, look: (name: string) => string): string[] {
  return [...value.matchAll(/var\(\s*(--[\w-]+)|(#[\da-f]{3,8}\b|\b(?:rgb|hsl|oklch|oklab)a?\([^()]*\))/gi)]
    .map(([, name, written]) => (name ? look(name) : written!))
    .filter(isThemeableColor);
}

/** Checks component styles against the tokens. */
export function checkStyles(
  styles: Styles,
  layers: ThemeLayers,
  config: OffplumbConfig,
  /** The rest of the project, where only a part of it is checked. */
  project?: Styles,
): { findings: Finding[]; stats: Report['stats']['styles'] } {
  const base = config.themes[0]!.name;
  const themes = config.themes.map((theme) => theme.name);
  const resolver = new ThemeResolver(layers, base);
  const names = new Set([...layers.values()].flatMap((layer) => [...layer.keys()]));
  const rem = config.rem ?? rootSize([...styles.alongside, ...styles.declarations]);
  const scales = new Scales(names, resolver, base, config.scales, rem);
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
  /** A component's own palette, which is the place for raw colors. */
  const isOwnPalette = (name: string) => name.startsWith('--') && isPaletteColor(name, ownHues);
  const ownHues = findHues([...names, ...styles.declared]);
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

  const { isThemed, isElsewhere, isThemeSelector, placeOf } = themesIn(config);
  /** What a file says about one selector, in however many rules. */
  const said = new Map<string, StyleDeclaration['siblings']>();
  const whereOf = ({ file, within, context }: StyleDeclaration) => [file, ...context, ...within.map(normalize)].join(' | ');
  for (const declaration of styles.declarations) {
    if (!/^(?:color|background(?:-color)?|color-scheme)$/.test(declaration.property)) continue;
    const key = whereOf(declaration);
    said.set(key, [...(said.get(key) ?? []), { property: declaration.property, value: declaration.value }]);
  }
  /** Colors and tokens in each file. One with many of its own and no tokens isn't made with them. */
  const apart = new Set<string>();
  for (const file of new Set(styles.declarations.map((declaration) => declaration.file))) {
    const inFile = styles.declarations.filter((declaration) => declaration.file === file);
    if (inFile.some(({ value }) => [...value.matchAll(/var\(\s*(--[\w-]+)/g)].some((match) => names.has(match[1]!)))) continue;
    if (new Set(inFile.flatMap(({ value }) => value.match(/#[\da-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\([^)]*\)/gi) ?? [])).size >= 5) apart.add(file);
  }

  const forTheme = [...styles.declarations, ...styles.alongside].filter(isThemed);
  const handled = new Set([
    ...forTheme.map(placeOf),
    // A custom property is one thing wherever it's set.
    ...forTheme.flatMap(({ property }) => (property.startsWith('--') ? [property] : [])),
  ]);
  const isHandled = (declaration: StyleDeclaration) => handled.has(placeOf(declaration)) || handled.has(declaration.property);

  const isPlainText = (color: string) => colorKey(color) === (isDark(config.themes[0]!) ? '255 255 255' : '0 0 0');
  /** What a rule's text and background come to in each theme, if both can be told. */
  const contrasts = (declaration: StyleDeclaration) => {
    const own = /^background(?:-color)?$/;
    const other = declaration.property === 'color' ? own : own.test(declaration.property) ? /^color$/ : undefined;
    const partner = other && [...(said.get(whereOf(declaration)) ?? []), ...declaration.siblings].filter(({ property }) => other.test(property)).at(-1);
    if (!partner) return undefined;
    // A theme's own rule may have set the partner there.
    if (isHandled({ ...declaration, property: partner.property })) return undefined;
    const ratios = themes.map((theme) => {
      const dark = isDark(config.themes.find(({ name }) => name === theme)!);
      const [a, b] = [declaration.value, partner.value].map((value) => luminance(resolver.resolveValue(pickScheme(value, dark), theme).value));
      return { theme, ratio: a === undefined || b === undefined ? NaN : contrast(a, b) };
    });
    if (ratios.some(({ ratio }) => Number.isNaN(ratio))) return undefined;
    // On a light surface, a pair is what the page was in one theme. On anything deeper it goes with that.
    const back = luminance(resolver.resolveValue(declaration.property === 'color' ? partner.value : declaration.value, base).value);
    const isPageLike = isDark(config.themes[0]!) ? back! <= DEEP : back! >= PALE;
    const isStatic = new Set(themes.map((theme) => resolver.resolveValue(partner.value, theme).value)).size === 1;
    const stays = isStatic && !isPageLike;
    const [lost] = [...ratios].sort((x, y) => x.ratio - y.ratio);
    const best = Math.max(...ratios.map(({ ratio }) => ratio));
    // What can't be read in the theme it was made in is set some other way by the time it's seen.
    const isLost = lost!.theme !== base && lost!.ratio < READABLE && best >= LEGIBLE;
    // Text on a background that's like the page in no theme, such as white on a red pill, is on a surface
    // of its own, and a token that follows the page would be wrong there.
    const isOnOwn =
      declaration.property === 'color' &&
      config.themes.every((theme) => {
        const light = luminance(resolver.resolveValue(pickScheme(partner.value, isDark(theme)), theme.name).value);
        return light !== undefined && (isDark(theme) ? light > DEEP : light < PALE);
      });
    return { partner, stays, isOnOwn, lost: isLost ? lost : undefined };
  };

  /** The tokens each file uses. */
  const usedIn = new Map<string, Set<string>>();
  const countIn = new Map<string, number>();
  /** The colors that rules of a theme's own change, by what they color, with where. */
  const changed = new Map<string, Set<string>>();
  const familyOf = (property: string) => property.match(/^(?:border|background|outline)/)?.[0] ?? property;
  for (const declaration of styles.declarations) {
    const { file, property, value } = declaration;
    if (!usedIn.has(file)) usedIn.set(file, new Set());
    for (const match of value.matchAll(/var\(\s*(--[\w-]+)/g)) usedIn.get(file)!.add(match[1]!);
    countIn.set(file, (countIn.get(file) ?? 0) + 1);
    if (isThemed(declaration) || !COLOR_PROPERTY.test(property) || !handled.has(placeOf(declaration))) continue;
    for (const color of colorsIn(value, (name) => resolver.resolve(name, base).value)) {
      const key = `${familyOf(property)} ${colorKey(color)}`;
      changed.set(key, (changed.get(key) ?? new Set()).add(placeOf(declaration)));
    }
  }

  /** What says a color that stays put isn't meant to, beyond that it could be wrong. */
  // A pale gray line stays pale when the page turns dark, and is a bright line there: on unseen apps, Medplum's
  // borders, judged bugs (accuracy/README.md). Not white, which is more often on something of its own.
  const glares = (property: string, color: string) =>
    themes.length > 1 &&
    !isDark(config.themes[0]!) &&
    config.themes.some((theme) => isDark(theme)) &&
    /^(?:border|outline|column-rule)/.test(property) &&
    isNeutral(color) &&
    !PLAIN.has(colorKey(color)) &&
    (alphaOf(color) ?? 1) === 1 &&
    (luminance(color) ?? 0) > PALE;
  const GLARE = ' It stays this pale when the page turns dark, so it shows as a bright line there.';

  const evidence = (declaration: StyleDeclaration, color: string, role?: Role): string => {
    const { property, file } = declaration;
    const same = tokensFor(color, role).filter((name) => !isPrimitive(name));
    if (!isNeutral(color) && !PURE.test(color) && same.length) return '';
    if (themes.length < 2) return '';
    // Every file of a bundle is one file, and white is for anything.
    const isPlain = PLAIN.has(colorKey(color)) || (countIn.get(file) ?? 0) > BUNDLE;
    const beside = !isPlain && same.find((name) => role && roleOfToken(name) === role && moves(name) && usedIn.get(file)?.has(name));
    if (beside) return ` ${beside} has this color and follows the theme, and is used in this file.`;
    const others = [...(changed.get(`${familyOf(property)} ${colorKey(color)}`) ?? [])].filter((place) => place !== placeOf(declaration));
    if (!isPlain && others.length >= 2) return ` ${others.length} other places change this same color for a theme.`;
    if (glares(property, color)) return GLARE;
    const light = luminance(color);
    // Blue is the one that's plain on white and lost on black.
    if (!isDark(config.themes[0]!) && /^(?:color|outline(?:-color)?)$/.test(property) && light !== undefined && light > 0.03 && light < 0.08 && !isNeutral(color)) {
      return ` It is ${contrast(light, DARK_PAGE).toFixed(1)}:1 on a dark page.`;
    }
    return '';
  };

  const tokenPrefix = commonPrefix([...names]);
  const systemWords = prefixesOf(names);
  // Those of the tokens are all here, whatever reads them.
  const unseen = [...styles.readPrefixes].filter((prefix) => ![...names].some((name) => name.startsWith(prefix)));
  const prefixes = [...styles.prefixes, ...unseen];
  const known = (name: string) =>
    names.has(name) || styles.declared.has(name) || prefixes.some((prefix) => name.startsWith(prefix));

  const namespaceOf = (name: string) => name.match(/^--_?[a-z\d]+/i)?.[0] ?? name;
  // Where much is read that nothing sets, and all with something else to use, it's settings for others.
  const unset = new Map<string, number>();
  for (const name of styles.optional) {
    if (!known(name)) unset.set(namespaceOf(name), (unset.get(namespaceOf(name)) ?? 0) + 1);
  }
  const own = new Map<string, number>();
  for (const name of [...names, ...styles.declared]) own.set(namespaceOf(name), (own.get(namespaceOf(name)) ?? 0) + 1);
  const isSettings = (name: string) => (unset.get(namespaceOf(name)) ?? 0) > (own.get(namespaceOf(name)) ?? 0);

  /** What something besides the themes sets. */
  const outside = new Set([...styles.declarations, ...styles.alongside].filter((each) => !isThemed(each) && each.property.startsWith('--') && !ROOT.test(each.selectors[0] ?? '')).map(({ property }) => property));

  /** The names that are read with nothing to use instead, and that nothing sets. */
  const missing = new Set(
    styles.declarations.flatMap(({ value }) =>
      [...value.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)].map((match) => match[1]!).filter((name) => !known(name) && !styles.packaged?.has(name)),
    ),
  );

  /** The names a token goes by on the way to its value. One that's worked out from others stops there. */
  const aliasesFrom = (name: string): string[] => {
    const chain = [name];
    for (;;) {
      const next = resolver.declaration(chain.at(-1)!, base)?.value.match(/^var\(\s*(--[\w-]+)/)?.[1];
      if (!next || chain.includes(next)) return chain;
      chain.push(next);
    }
  };

  /** How many of a scale's values are its tokens, and how many are the same things written in. */
  const habits = new Map(SCALES.map((scale) => [scale, { tokens: 0, written: 0 }]));
  const add = (scale: ScaleName, how: 'tokens' | 'written') => void habits.get(scale)![how]++;
  /** Too few to say, or mostly tokens, so a value written in is the odd one out. */
  const isUsual = ({ tokens, written }: { tokens: number; written: number }, times = 1) =>
    tokens + written < ENOUGH || tokens >= written * (tokens + written < PLENTY ? 1 : times);
  /** The same in each file, where a size that isn't a token's counts too: the file has a way of its own. */
  const habitsIn = new Map<string, { tokens: number; written: number; own: number }>();
  const addIn = (file: string, scale: ScaleName, how: 'tokens' | 'written' | 'own') => {
    const key = `${file} ${scale}`;
    if (!habitsIn.has(key)) habitsIn.set(key, { ...NONE, own: 0 });
    habitsIn.get(key)![how]++;
  };
  /**
   * A file whose sizes are mostly its own, none of them a token's, keeps a scale of its own, and one of them that
   * lands on a token's value does so by chance. Size errors were wrong 25 times in 36 on projects it hadn't seen,
   * most of them in two apps that size their pages by the pixel (accuracy/README.md).
   */
  const keepsOwnScale = (file: string, scale: ScaleName) => {
    const { tokens, written, own } = habitsIn.get(`${file} ${scale}`) ?? { ...NONE, own: 0 };
    return own >= ENOUGH && own >= OWN * (tokens + written - own);
  };
  /** The start every token's name shares, `--mantine-`, by which names it sets as the page runs are its too. */
  const systemPrefix = tokenPrefix.length > 3 ? tokenPrefix : undefined;
  /**
   * A file that reads none of the system's tokens and gives no component a step of its scale, and writes a size of
   * its own, sizes things its own way, and one of its sizes that lands on a token's value does so by chance. Across
   * five rounds on projects it hadn't seen, size errors in files like these were right 15 times in 48, against 150
   * in 244 for the rest (accuracy/README.md, unseen17).
   */
  const isOffSystem = (file: string, scale: ScaleName) => {
    const mentions = styles.mentions?.get(file) ?? project?.mentions?.get(file);
    if (!mentions || mentions.steps > 0) return false;
    if ([...mentions.reads].some((name) => names.has(name) || (systemPrefix && name.startsWith(systemPrefix)))) return false;
    return (habitsIn.get(`${file} ${scale}`)?.own ?? 0) >= 1;
  };
  /**
   * A project that gives its components sizes by number (`gap={8}`, `fontSize: 12`) at least as often as by a step of
   * the scale (`gap="xs"`) hasn't settled on the scale, and a stylesheet's size that lands on a token's value may do
   * so by chance. Across seven rounds on projects it hadn't seen, stylesheet size errors in projects like these were
   * right 14 times in 58, against 68 in 124 in the rest (accuracy/README.md, unseen18).
   */
  const sizing = { steps: 0, numbers: 0 };
  for (const { steps, numbers } of (project ?? styles).mentions?.values() ?? []) {
    sizing.steps += steps;
    sizing.numbers += numbers;
  }
  const sizesByNumber = sizing.steps > 0 && sizing.numbers >= sizing.steps;
  /** A token every theme gets from an installed package, not from the project's own files. */
  const fromPackage = (name: string) => {
    const declared = [...layers.values()].flatMap((layer) => layer.get(name) ?? []);
    return declared.length > 0 && declared.every(({ file }) => /[\\/]node_modules[\\/]/.test(file));
  };
  const isStylesheet = (file: string) => /\.(?:css|scss|sass|less|pcss|styl)$/i.test(file);
  /**
   * How often the project's files use each token, and how often they write its value in. A use is a `var()` that reads
   * it, or the step it's named for given to a component or read off the theme object (`gap="md"`, `theme.spacing.md`).
   * Where only a package declares the token and the project uses it less often than it writes the value, the project
   * hasn't taken that step up, and a size that lands on it mostly does so by chance: across nine rounds on projects it
   * hadn't seen, size errors like these were right 5 times in 62, and never in the last three rounds
   * (accuracy/README.md, sizes by how often the project uses the step).
   */
  const used = new Map<string, number>();
  for (const { uses } of (project ?? styles).mentions?.values() ?? []) {
    for (const [key, times] of uses ?? []) used.set(key, (used.get(key) ?? 0) + times);
  }
  const usesOf = (name: string, scale: ScaleName) => {
    const [, step] = name.match(/-([a-z\d]+)$/i) ?? [];
    return (used.get(name) ?? 0) + (step ? (used.get(`${scale} ${step}`) ?? 0) : 0);
  };
  const writtenAs = new Map<string, number>();
  const STEPPED = new Set<ScaleName>(['space', 'radius', 'fontSize']);
  const times = (count: number) => (count === 1 ? 'once' : `${count} times`);
  for (const { property, value, disabled, file, context } of (project ?? styles).declarations) {
    const on = scalesOf(property).filter((scale) => scales.isScale(scale));
    if (on.length === 0 || disabled || context.some((rule) => /^font-face/.test(rule))) continue;
    valueParser(value).walk((node) => {
      if (node.type === 'function' && node.value === 'var') {
        const name = node.nodes.find((part) => part.type === 'word')?.value ?? '';
        const scale = on.find((candidate) => aliasesFrom(name).some((step) => scales.of(step).includes(candidate)));
        // A token of some other kind is still not a value written in.
        const used = scale ?? (names.has(name) ? on[0] : undefined);
        if (used) {
          add(used, 'tokens');
          addIn(file, used, 'tokens');
        }
        return false;
      }
      if (node.type !== 'word' || node.value.startsWith('-')) return undefined;
      const size = measure(node.value, rem);
      const scale = on.find((candidate) => size?.kind === KIND[candidate] && size && !isTrivial(candidate, size.amount));
      if (scale) addIn(file, scale, 'written');
      const matched = scale ? scales.matching(scale, node.value) : [];
      for (const { name } of matched) writtenAs.set(name, (writtenAs.get(name) ?? 0) + 1);
      if (scale && matched.length) add(scale, 'written');
      else if (scale) addIn(file, scale, 'own');
      return undefined;
    });
  }

  const findings: Finding[] = [];
  const stats = { checked: 0, errors: 0, warnings: 0, allowed: 0 };

  const checkOne = (declaration: StyleDeclaration) => {
    const { property, value, file, line, endLine, context } = declaration;
    const path = relative(config.root ?? process.cwd(), file).split(sep).join('/');
    const parsed = valueParser(value);
    let checked = false;
    let worst: Severity | 'allowed' | undefined;
    const reported = new Set<string>();
    const isForIcons = /icon|svg|glyph/i.test(declaration.within.join());

    const report = (
      rule: string,
      severity: Severity,
      written: string,
      message: string,
      extra: Partial<Pick<Finding, 'values' | 'chain' | 'suggestions' | 'cause' | 'maybe'>> = {},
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
        cause: `${rule} ${written}`,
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
      const only = names.has(name) && !resolver.declaration(name, base) ? themes.filter((theme) => layers.get(theme)!.has(name)) : [];
      if (only.length && !hasFallback && !isThemed(declaration) && !isElsewhere(declaration) && !outside.has(name) && !/print/i.test(file.split(/[\\/]/).at(-1)!)) {
        report(
          UNKNOWN_TOKEN,
          // Text with no color takes the one around it, which may be what's meant.
          property === 'color' ? 'warning' : 'error',
          `var(${name})`,
          `${name} is only set in ${either(only)}, so in ${base} ${property} gets no value from it.`,
          {},
          name,
        );
      } else if (known(name)) {
        checked = true;
      } else if (!hasFallback) {
        const near = closest(name, names, tokenPrefix);
        // A package sets it, unless it's a slip of the keys away from a token, which is what was meant.
        if (styles.packaged?.has(name) && !near) {
          checked = true;
          continue;
        }
        const handsOn = property.startsWith('--') && parsed.nodes.length === 1 && whole;
        if (handsOn && !near) {
          // Handing on a setting that isn't there is the same as not handing it on.
          if (!(tokenPrefix && name.startsWith(tokenPrefix))) continue;
          // And whatever reads it has something else to use.
          if (styles.optional.has(property)) continue;
        }
        // Close to a name that's there, it's that one mistyped. With the prefix of a system whose tokens
        // are all here, it isn't one of them. Anything else may be set somewhere that isn't listed.
        const isSystems = !!tokenPrefix && name.startsWith(tokenPrefix) && styles.scripts && !handsOn && !styles.optional.has(name);
        // With a file missing, what's in it is like what's here too, so only a slip of the keys is sure.
        const isNear = !!near && (missing.size <= MANY || (!!tokenPrefix && name.startsWith(tokenPrefix)) || distance(name, near) <= 2);
        const isSure = !isSettings(name) && (isNear || isSystems);
        report(
          UNKNOWN_TOKEN,
          isSure ? 'error' : 'warning',
          `var(${name})`,
          `${name} isn't declared anywhere, so ${property} gets no value from it.` +
            (near ? ` Did you mean ${near}?` : '') +
            (isSure ? '' : ` If a script or another package sets it, list that under "reads".`),
          // Where much is missing, it's most likely a file.
          { suggestions: near ? [near] : [], ...(!isSure && missing.size > MANY && { cause: UNKNOWN_TOKEN }) },
          name,
        );
      }
    }

    // --- raw-color, and primitive-color
    // Setting a token again for a page or a theme is theming, not styling.
    const isDefinition = declaration.onlyCustom && declaration.selectors.length > 0 && declaration.selectors.every((selector) => ROOT.test(selector));
    const setsToken =
      isDefinition || names.has(property) &&
      (declaration.selectors.some((selector) => ROOT.test(selector) || isThemeSelector(selector)) ||
        (declaration.onlyCustom && declaration.sets.filter((name) => names.has(name)).length >= THEME_SIZE));
    // `--dark: #000` beside `--light: #fff` is one for each theme.
    const namesTheme = property.startsWith('--') && /-(?:light|dark)(?:-|$)/.test(kebab(property));
    const follows = isElsewhere(declaration) || isThemed(declaration) || isHandled(declaration);
    const pair = themes.length > 1 && !follows ? contrasts(declaration) : undefined;
    const isUnreadable = pair?.lost
      ? ` With ${pair.partner.property === 'color' ? 'the text' : 'the background'} ${pair.partner.value}, its contrast in ` +
        `${pair.lost.theme} is ${pair.lost.ratio.toFixed(2)}:1.`
      : '';
    if (!setsToken && !namesTheme && !isOwnPalette(property) && !declaration.disabled && !isElsewhere(declaration) && !(follows && property.startsWith('--') && !(names.has(property) && !isThemed(declaration))) && (COLOR_PROPERTY.test(property) || property.startsWith('--'))) {
      const mixes = /color-mix\(/i.test(value);
      const isWheel = /gradient\(/i.test(value) && (value.match(PURE_HUES) ?? []).length >= 4;
      const flagRaw = (written: string, isFallback = false) => {
        // Every hue, for picking one; and a fade to or from black or white.
        if (isWheel) return;
        if (/gradient\([^;]*\btransparent\b/i.test(value) && BLACK_OR_WHITE.test(written)) return;
        if (!isThemeableColor(written) && !NAMED_COLORS.has(written.toLowerCase()) && !isSystemColor(written, property)) return;
        const role = roleOfProperty(property);
        // With one theme there is nothing to follow, but a copy is a copy.
        const themed = themes.length > 1 ? themedFor(written, role) : tokensFor(written, role);
        // Two grays may be the same by chance, and so may a plain red. Two other colors for one use hardly.
        // A token for a thing of its own, such as a callout or the footer, has its color by chance: on projects it
        // hadn't seen, a copy of one was right 0 times in 6, and of a token for any use 4 times in 7 (accuracy/README.md).
        const copied = themed.filter((name) => role && roleOfToken(name) === role && !isForAThing(name, systemWords));
        const isExact = copied.length > 0 && !isNeutral(written) && !PURE.test(written);
        // A color this particular is hardly a token's by chance, whatever the token is called.
        // Nothing to stray from.
        if (byColor.size === 0) return;
        // It's the shadow that's written by hand, and that's reported as one.
        if (property === 'box-shadow' && scales.isScale('shadow') && references.length === 0) return;
        const why = isUnreadable || isExact ? '' : evidence(declaration, written, role).trimEnd();
        // A tint, a shadow and the shades of a picture are written by hand too, and are more often meant.
        const isShaded = (alphaOf(written) ?? 1) < 1 || /gradient\(|color-mix\(/i.test(value) || OVERLAY.test(property);
        // A component's own variable may be where its colors are kept, and a theme's own rule has seen to itself.
        const isKept = isFallback || property.startsWith('--') || follows || /light-dark\(/i.test(value) || isSystemColor(written, property);
        // A brand's, a chart's or a swatch's color isn't the system's, and `.text-black` is there to be black.
        const isFixed =
          [property, ...declaration.within].some((name) => FIXED.test(name)) ||
          declaration.within.some((rule) => COLOR_CLASS.test(rule) || SYNTAX.test(rule));
        // White and black are some token's by chance: on fifteen apps it hadn't seen, the token named for them was
        // right 1 time in 17 (accuracy/README.md).
        const isPlain = BLACK_OR_WHITE.test(written);
        if (pair?.isOnOwn && !isUnreadable) {
          // On a surface of its own, the token to use is one that stays put too.
          const still = tokensFor(written, role).filter((name) => !moves(name)).slice(0, 3);
          report(
            RAW_COLOR,
            still.some((name) => !isForAThing(name, systemWords)) && !isPlain && !isShaded && !isKept && !isFixed ? 'error' : 'warning',
            written,
            `${property} has the color ${written} written in, on ${pair.partner.value}, which is a surface of its own ` +
              `in every theme, so it's right that it doesn't follow the theme. ` +
              (still.length
                ? `It won't change with the palette, though. ${either(still)} has the same color and stays the same in every theme.`
                : `No token that stays the same in every theme has this color.`),
            { suggestions: still, ...(isFixed && { maybe: true }) },
          );
          return;
        }
        const pool = isExact ? copied : themed.length ? themed : tokensFor(written, role);
        const fit = pool.filter((name) => !isForAThing(name, systemWords));
        const any = [...fit, ...pool.filter((name) => !fit.includes(name))].slice(0, 3);
        // A copy of a token's color strays from it. A color no token has may well be meant: on ten apps it hadn't
        // seen, readers judged 5 of 47 of those worth fixing (accuracy/README.md). Unless something says it goes wrong.
        const strays = (fit.length > 0 && !isPlain) || !!why;
        report(
          RAW_COLOR,
          isUnreadable || (strays && !isShaded && !isKept && !isFixed) ? 'error' : 'warning',
          written,
          `${property} has the color ${written} written in, so it can't follow the theme or a ` +
            `change to the palette.${isUnreadable}${why} ` +
            (any.length
              ? `The same color is ${either(any)}.`
              : colored(written).length
                ? `No ${role ? `${role} ` : ''}token that follows the theme has this color.${misfit(written, role)}`
                : `No token has this color.`),
          { suggestions: any, ...(!isUnreadable && isFixed && { maybe: true }) },
        );
      };
      const walk = (nodes: Node[], isFallback = false) => {
        for (const node of nodes) {
          if (node.type === 'function') {
            if (COLOR_CALL.test(node.value)) {
              const hasReference = valueParser.stringify(node.nodes).includes('var(');
              if (!hasReference) flagRaw(valueParser.stringify(node), isFallback);
            } else if (node.value.toLowerCase() === 'var') {
              // With nothing there to use, what's in its place is what's used.
              const name = node.nodes.find((part) => part.type === 'word')?.value;
              const comma = node.nodes.findIndex((part) => part.type === 'div');
              if (name && comma !== -1 && !known(name)) walk(node.nodes.slice(comma + 1), true);
            } else if (!KEYWORD_PARENT.test(node.value)) walk(node.nodes, isFallback);
          } else if (node.type === 'word') {
            if (node.value.startsWith('#')) flagRaw(node.value, isFallback);
            // A bare word in a custom property could be anything, so only a whole value counts.
            else if (NAMED_COLORS.has(node.value.toLowerCase()) || isSystemColor(node.value, property)) {
              if (!property.startsWith('--') || value === node.value) flagRaw(node.value, isFallback);
            }
          }
        }
      };
      walk(parsed.nodes);

      // Written out as a token is, theme for theme, which isn't by chance.
      const switched = value.match(/light-dark\((?:[^()]|\([^()]*\))*\)/i)?.[0];
      if (switched && themes.length > 1 && config.themes.some((theme) => isDark(theme)) && config.themes.some((theme) => !isDark(theme))) {
        const role = roleOfProperty(property);
        const picked = config.themes.map((theme) => ({ theme: theme.name, text: tidy(pickScheme(switched, isDark(theme))) }));
        const same = [...names]
          .filter((name) => picked.every(({ theme, text }) => tidy(resolver.declaration(name, theme)?.value ?? '') === text))
          // One for a thing or a state of its own has its color by chance.
          .filter((name) => suits(name, role) >= 0 && name !== property && !stateOfToken(name) && !/-(?:code|placeholder|backdrop|skeleton)(?:-|$)/.test(name))
          .sort((a, b) => rank(b, role) - rank(a, role))
          .slice(0, 3);
        if (same.length && new Set(picked.map(({ text }) => text)).size > 1) {
          report(
            RAW_COLOR,
            'warning',
            switched,
            `${property} writes out what ${either(same)} is in each theme, so it won't change with it. Use the token.`,
            { suggestions: same },
          );
        }
      }

      if (themes.length > 1 && !follows) {
        const overlays = OVERLAY.test(property) || /gradient\(/.test(value);
        for (const { name, switches } of references) {
          // `light-dark()` takes one color for each theme.
          if (switches) continue;
          // `--border-on-light` in a rule that's for both, where `--border` is for both.
          const both = name.match(/^(--.+?)(?:-on)?-(?:light|dark)$/)?.[1];
          if (both && names.has(both) && names.has(name) && moves(both) && !moves(name) && both !== property && !namesTheme) {
            const here = valuesOf(both);
            if (Object.values(here).includes(resolver.resolve(name, base).value)) {
              report(
                PRIMITIVE_COLOR,
                'warning',
                `var(${name})`,
                `${property} uses ${name}, which is for one theme, in all of them. ${both} is the same color there, and follows the theme.`,
                { suggestions: [both], values: valuesOf(name), chain: [name], maybe: true },
                name,
              );
              continue;
            }
          }
          // A static alias is the theme rule's to report, once, where it's declared.
          if (!isPrimitive(name) || moves(name)) continue;
          const color = resolver.resolve(name, base).value;
          if (!isThemeableColor(color) || (overlays && isShade(color))) continue;
          // `.text-blue` is there to be blue.
          const hue = kebab(name).split('-').at(-1)!;
          if (declaration.within.some((rule) => new RegExp(`[.-]${hue}(?![a-z])`, 'i').test(rule))) continue;
          const role = roleOfProperty(property);
          const why = isUnreadable ? '' : evidence(declaration, color, role);
          const instead = themedFor(color, role).filter((token) => token !== name);
          // With a token made for this, the palette is the wrong place to take it from. Without, it's a matter of what it's for.
          if (!isUnreadable && instead.length === 0) {
            if (isText(property, role) && colorKey(color) === colorKey('#ffffff')) continue;
            if (pair?.stays || (!why && (showsOnBoth(color) || isBright(color)))) continue;
            if ([property, name, ...declaration.within].some((of) => FIXED.test(of))) continue;
            // Mixed into another color, or at some opacity, it's a shade of what's there.
            if (/color-mix\(|\bfrom\s/i.test(value) || declaration.siblings.some(isFaint)) continue;
          }
          const themed = instead.slice(0, 3);
          const isGlaring = why === GLARE && !pair?.isOnOwn && !pair?.stays;
          report(
            PRIMITIVE_COLOR,
            isUnreadable || isGlaring ? 'error' : 'warning',
            `var(${name})`,
            `${property} uses ${name} directly. It is ${color} in every theme, so this can't follow ` +
              `the theme.${isUnreadable}${why}` + (themed.length ? ` Did you mean ${either(themed)}?` : misfit(color, role)),
            { suggestions: themed, values: valuesOf(name), chain: [name], ...(!isUnreadable && !isGlaring && !why && themed.length === 0 && { maybe: true }) },
            name,
          );
        }
      }
    }

    // --- wrong-role
    const isFill = /^background(?:-color)?$/.test(property);
    if ((isFill || property === 'color') && !declaration.disabled && !isElsewhere(declaration) && parsed.nodes.length === 1 && references.length === 1) {
      const { name } = references[0]!;
      const own = names.has(name) && moves(name) && !stateOfToken(name) ? roleOfToken(name) : undefined;
      // A line is drawn with a background, and so is what's filled with the text's color on purpose.
      const isLine = declaration.siblings.some(({ property: of, value: size }) => /^(?:min-|max-)?(?:height|width|block-size|inline-size)$/.test(of) && (measure(size)?.amount ?? 99) <= 4) || /(?:^|[.\s_-])(?:separator|divider|rule|line|border|track|thumb|caret|arrow|indicator|bar|dot|knob|handle)(?![a-z])/i.test(declaration.within.join(' '));
      const other = declaration.siblings.find(({ property: of }) => (isFill ? of === 'color' : /^background(?:-color)?$/.test(of)))?.value.match(/var\(\s*(--[\w-]+)/)?.[1];
      const isInverted = !!other && roleOfToken(other) === (isFill ? 'background' : 'text');
      const wanted: Role = isFill ? 'background' : 'text';
      const value = own && own !== wanted ? JSON.stringify(valuesOf(name)) : '';
      const base0 = own && own !== wanted ? resolver.resolve(name, base).value : '';
      const same = base0 ? tokensFor(base0, wanted).filter((token) => token !== name && roleOfToken(token) === wanted && moves(token)).sort((a, b) => Number(JSON.stringify(valuesOf(b)) === value) - Number(JSON.stringify(valuesOf(a)) === value)).slice(0, 3) : [];
      // With no token of the right kind at that color, it may be the one there is.
      if (same.length && !isLine && !isInverted) {
        report(
          WRONG_ROLE,
          'warning',
          `var(${name})`,
          `${property} uses ${name}, which is a ${own} token. It's the right color today, until ${own === 'text' ? 'text' : `${own}s`} change. Did you mean ${either(same)}?`,
          { suggestions: same, values: valuesOf(name), chain: [name] },
          name,
        );
      }
    }

    // --- off-scale, and wrong-scale
    /** A size in this value that no token has. */
    let ownSize: string | undefined;
    const ownScales = setsToken || names.has(property) ? [] : scalesOfOwn(property);
    const onto = [...scalesOf(property), ...(property.startsWith('--') ? ownScales : [])];
    const expected = onto.filter((scale) => scales.isScale(scale));
    const isOnScale = onto.length > 0 && references.some(({ name, whole }) => whole && aliasesFrom(name).some((step) => scales.of(step).length));
    if ((expected.length || isOnScale) && !declaration.disabled && !context.some((rule) => /prefers-reduced-motion/.test(rule))) {
      for (const { name, whole } of references) {
        // Part of a sum is there for its size: half a radius is how far text clears a corner.
        if (!whole) continue;
        const chain = aliasesFrom(name);
        const on = unique(chain.flatMap((step) => scales.of(step)));
        if (on.length === 0) continue;
        checked = true;
        if (on.some((scale) => onto.includes(scale))) continue;
        // What a component calls its own may be for more than its name says.
        if (property.startsWith('--') && expected.flatMap((scale) => scales.matching(scale, resolver.resolve(name, base).value)).length === 0) continue;
        // A box-shadow is made of lengths, so a token of another scale belongs inside one.
        if (property === 'box-shadow') continue;
        const { value: resolved } = resolver.resolve(name, base);
        const same = expected.flatMap((scale) => scales.matching(scale, resolved).map((token) => token.name));
        report(
          WRONG_SCALE,
          // With no token of the right kind to use, it may be the size of the other thing that's meant.
          same.length ? 'error' : 'warning',
          `var(${name})`,
          `${property} uses ${name}, which is a ${either(on.map((scale) => SCALE_LABEL[scale]))} token` +
            (chain.length > 1 ? ` (${chain.join(' → ')})` : '') +
            `. The value may look right today, but changing that scale would change this too. ` +
            (same.length
              ? `The ${SCALE_LABEL[expected[0]!]} token with the same value is ${either(same)}.`
              : expected.length
                ? `Use a ${either(expected.map((scale) => SCALE_LABEL[scale]))} token.`
                : `There are no ${either(onto.map((scale) => SCALE_LABEL[scale]))} tokens to use.`),
          { suggestions: same, chain, ...(expected.length === 0 && { maybe: true }) },
          name,
        );
      }

      // In `padding: 6px 12px`, a 12px that's on the scale beside a 6px that isn't was likely tuned with it.
      ownSize = parsed.nodes.find((node) => {
        if (node.type !== 'word' || node.value.startsWith('-')) return false;
        const size = measure(node.value, rem);
        const scale = expected.find((each) => size && KIND[each] === 'length' && size.kind === 'length');
        return !!scale && !isTrivial(scale, size!.amount) && scales.matching(scale, node.value).length === 0;
      })?.value;
      for (const node of parsed.nodes) {
        checkLiteral(node, expected);
        if (node.type !== 'function') continue;
        if (node.value.toLowerCase() === 'var') {
          const name = node.nodes.find((part) => part.type === 'word')?.value;
          const comma = node.nodes.findIndex((part) => part.type === 'div');
          if (name && comma !== -1 && !known(name)) for (const part of node.nodes.slice(comma + 1)) checkLiteral(part, expected, true);
        // A fluid space goes between sizes of its own. Beside a token, it's a size in place of the token.
        } else if (/^(?:clamp|min|max)$/i.test(node.value) && (property === 'font-size' || valueParser.stringify(node.nodes).includes('var('))) {
          for (const part of node.nodes) checkLiteral(part, expected, true);
        }
      }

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
        } else if (!follows && !/^(?:inherit|initial|unset|revert|revert-layer)$/.test(value)) {
          report(OFF_SCALE, 'warning', value, `${property} is written by hand, and none of the shadow tokens is the same.`);
        }
      }
    }

    /** `isInside` when it's a fallback, or a limit on a size that's worked out. */
    function checkLiteral(node: Node, on: ScaleName[], isInside = false) {
      if (node.type !== 'word' && !(node.type === 'function' && node.value === 'cubic-bezier')) return;
      const written = valueParser.stringify(node);
      if (on.includes('easing') && node.type === 'word' && EASING_WORD.test(written)) {
        report(OFF_SCALE, 'warning', written, `${property} uses ${written}, the browser's own curve. The easing tokens are ${either(scales.on('easing').slice(0, 3).map(({ name }) => name))}.`);
        return;
      }
      // Words for a number.
      // `bold` is 700, to the browser and to the scale.
      const amount = property === 'font-weight' && /^bold$/i.test(written) ? '700' : written;
      const size = measure(amount, rem);
      const fits = on.filter((scale) =>
        scale === 'easing' ? node.type === 'function' : size && size.kind === KIND[scale],
      );
      const [first] = fits;
      // No one's text is an icon's size but by chance.
      // The page's own size is what a rem is.
      if (property === 'font-size' && declaration.selectors.some((selector) => /^(?::root|html)$/.test(selector.trim()))) return;
      if (first === 'iconSize' && property === 'font-size' && !isForIcons) return;
      if (!first || (size && isTrivial(first, size.amount))) return;
      checked = true;

      // An endless animation's pace is its own, not a step on the scale for transitions.
      if (first === 'duration' && property.startsWith('animation') && /\binfinite\b/.test(value)) return;
      // A nudge to line something up, by however much it takes.
      if (written.startsWith('-')) return;
      const labels = either(fits.map((scale) => SCALE_LABEL[scale]));
      // A heading's size is for headings.
      const forThis = (name: string) => {
        const [heading] = kebab(name).match(/(?<=-)h[1-6]$/) ?? [];
        return !heading || declaration.within.some((rule) => new RegExp(`\\b${heading}\\b`).test(rule));
      };
      const same = fits.flatMap((scale) => scales.matching(scale, amount).map((token) => token.name)).filter(forThis);
      if (same.length) {
        // With tokens from two scales at one value, which is right depends on what this is.
        const pick = new Set(same.flatMap((name) => scales.of(name))).size > 1 ? ', whichever this is' : '';
        const habit = habits.get(first)!;
        const isHabit = isUsual(habit, MOSTLY) && isUsual(habitsIn.get(`${file} ${first}`) ?? NONE);
        // An icon's size is for icons.
        if (first === 'fontSize' && !same.some((name) => scales.of(name).includes('fontSize')) && !isForIcons) return;
        const isPaired = !isInside && !!ownSize && ownSize !== written;
        // Few weights, so a match is often chance, and many projects write every one: right 7 times in 16 on
        // fifteen apps it hadn't seen (accuracy/README.md).
        const isWeight = first === 'fontWeight';
        // A line height goes with the text it's on, and a few values (1.4, 1.5, 1.6) are everyone's, so one that equals
        // a line height a package sets, such as Mantine's, mostly matches one meant for another text size: right 5 times
        // in 49 across seven rounds of apps, and in no round more than twice. A system's own line heights are another
        // matter: in the answer key, written-in copies of them were drift 4 times in 5 (accuracy/README.md).
        const isLineHeight = first === 'lineHeight' && same.every(fromPackage);
        // A layer's token is named for its layer, and a number like 100 is anyone's: a z-index matched to a
        // dropdown's or a modal's was wrong 3 times in 3 on projects it hadn't seen. And a scroll offset isn't the
        // space between things that the spacing scale is for (accuracy/README.md).
        const isOtherJob = first === 'zIndex' || property.startsWith('scroll-');
        const isOwnScale = keepsOwnScale(file, first);
        const isOffSystemFile = !isOwnScale && isOffSystem(file, first);
        const isByNumber = !isOwnScale && !isOffSystemFile && sizesByNumber && isStylesheet(file);
        // A project that writes many of a scale's values and never one of its tokens hasn't taken that scale up, and a
        // value matches a token by chance. On every round, errors like these were right 6 times in 24, against more
        // than half the rest (accuracy/README.md).
        const isUnused = habit.tokens === 0 && habit.written >= PLENTY;
        const usedTimes = same.reduce((sum, name) => sum + usesOf(name, first), 0);
        const writtenTimes = Math.max(1, ...same.map((name) => writtenAs.get(name) ?? 0));
        const isRare = STEPPED.has(first) && same.every(fromPackage) && usedTimes < writtenTimes;
        // A scrollbar's parts are the browser's, and no scale is for them: wrong 5 times in 5 (accuracy/README.md).
        const isScrollbar = [...declaration.selectors, ...declaration.within].some((rule) => /::-webkit-scrollbar/.test(rule));
        // A radius of half the thing's width or height rounds its whole end. It makes a circle or a pill, and isn't
        // a step of the radius scale: wrong 8 times in 8 (accuracy/README.md).
        const round = first === 'radius' && size
          ? [...declaration.siblings, ...(declaration.inline ?? [])].find(({ property: of, value: across }) => {
              const length = /^(?:min-)?(?:width|height|block-size|inline-size)$/.test(of) ? measure(across, rem) : undefined;
              return length?.kind === 'length' && length.amount > 0 && size.amount * 2 >= length.amount;
            })
          : undefined;
        const isPlain = !isPaired && !isOwnScale && !isOffSystemFile && !isByNumber && !isUnused;
        report(
          OFF_SCALE,
          isInside || isPaired || isWeight || isLineHeight || isOtherJob || isOwnScale || isOffSystemFile || isByNumber || isUnused || isRare || isScrollbar || round || property.startsWith('--') ? 'warning' : 'error',
          written,
          `${property} has ${written} written in, which is the value of ${either(same)}. ` +
            `It won't move when the token does. Use ${either(same)}${pick}.` +
            (isPaired ? ` It's beside ${ownSize}, which no token has, so the two may have been chosen together.` : '') +
            (isLineHeight && !isPaired && !isOwnScale && !isOffSystemFile && !isByNumber ? ' A line height goes with the text it sets, so this may match a token meant for another size by chance.' : '') +
            (isOwnScale && !isPaired ? ` Most ${SCALE_LABEL[first]} values in this file are sizes no token has, so it may be on a scale of its own and match by chance.` : '') +
            (isOffSystemFile && !isPaired ? ` Nothing in this file uses the system's tokens, and it has ${SCALE_LABEL[first]} values no token has, so it may size things its own way and match by chance.` : '') +
            (isByNumber && !isPaired
              ? ` This project gives its components sizes by number (${sizing.numbers} times) at least as often as by a step of the scale (${sizing.steps}), so it may not have settled on the scale, and this may match by chance.`
              : '') +
            (isScrollbar && isPlain ? ` A scrollbar's parts are the browser's, and no scale is meant for them, so this may match by chance.` : '') +
            (round && !isScrollbar && isPlain ? ` It's half of the ${round.property} beside it (${round.value}) or more, so it rounds the whole end and isn't a step of the scale.` : '') +
            (isRare && !isScrollbar && !round && isPlain
              ? usedTimes === 0
                ? ` Nothing in the project uses ${either(same)}, and it writes this value ${times(writtenTimes)}, so it may not have taken this step up, and this may match by chance.`
                : ` The project uses ${either(same)} ${times(usedTimes)} and writes this value ${times(writtenTimes)}, so it may not have taken this step up, and this may match by chance.`
              : '') +
            (isHabit
              ? ''
              : isUnused
                ? ` All ${habit.written} ${SCALE_LABEL[first]} values here are written in, and none is a token, so the ` +
                  `project may not use this scale at all: it's one decision to make rather than a slip.`
                : ` ${habit.written} of ${habit.written + habit.tokens} ${SCALE_LABEL[first]} values here are written ` +
                  `in like this, so it's one decision to make rather than a slip.`),
          { suggestions: same, ...(!isHabit && { cause: `${OFF_SCALE} ${first}` }) },
        );
        return;
      }
      // A curve that's drawn for one thing is a choice.
      const near = first === 'zIndex' ? undefined : scales.almost(first, amount);
      if (!near || !forThis(near.name)) {
        if (first === 'easing') return;
        const nearest = scales.nearest(first, amount);
        report(
          OFF_SCALE,
          'warning',
          written,
          `${property} is ${written}, which isn't on the ${labels} scale.` +
            (nearest && forThis(nearest.name) ? ` The nearest is ${nearest.name} (${nearest.value}).` : ''),
          { suggestions: nearest && forThis(nearest.name) ? [nearest.name] : [], cause: `${OFF_SCALE} own ${first}` },
        );
        return;
      }
      report(
        OFF_SCALE,
        'warning',
        written,
        `${property} is ${written}, which is nearly ${near.name} (${near.value}) and isn't on the ${labels} scale.`,
        { suggestions: [near.name] },
      );
    }

    if (!checked) return;
    stats.checked++;
    if (worst === 'error') stats.errors++;
    else if (worst === 'warning') stats.warnings++;
    else if (worst === 'allowed') stats.allowed++;
  };

  // An @font-face describes a file, and var() means nothing there.
  styles.declarations.filter(({ context }) => !context.some((rule) => /^(?:font-face|counter-style|property|page)\b/.test(rule))).forEach(checkOne);
  return { findings, stats };
}

/** The declared name a misspelled or half-remembered one was probably meant to be. */
function closest(name: string, names: Set<string>, prefix: string): string | undefined {
  // Every word is there, in order, with some left out: `--line-height-tight` for `--font-line-height-tight`.
  const words = name.slice(2).split('-');
  const longer = [...names].filter((candidate) => {
    const theirs = candidate.slice(2).split('-');
    // `--menu-level` isn't `--menu-level-padding` with a word left out, but something of its own.
    if (theirs.at(-1) !== words.at(-1) && !candidate.startsWith(`${prefix || '--'}${name.slice(2)}`)) return false;
    if (candidate.startsWith(`${name}-`)) return false;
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
