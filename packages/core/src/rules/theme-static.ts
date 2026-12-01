import { isAllowed } from '../allow.js';
import { isPackage } from '../files.js';
import { contrast, isNeutral, isThemeableColor, isBright, isTranslucent, luminance, showsOnBoth } from '../color.js';
import type { ThemeLayers } from '../css-vars.js';
import { kebab, matchesAny } from '../match.js';
import { findHues, isPaletteColor, JOINED, STEP } from '../palette.js';
import { findPairs } from '../pairs.js';
import { roleOfToken, stateOfToken, suits, type Role } from '../roles.js';
import { ThemeResolver } from '../resolve.js';
import { isDark } from '../scheme.js';
import type { OffplumbConfig, Finding, Report } from '../types.js';

export const THEME_STATIC = 'theme-static-color';

/** Below this, a pair is too close in lightness to say which way around it is. */
const READABLE = 3;
/** The contrast text needs. */
const LEGIBLE = 4.5;
/** `--menu-color` is its text, and what others are mixed toward, `--mix-base`, is the page under them. */
const roleByEnding = (name: string): Role | undefined =>
  name.endsWith('-color') ? 'text' : name.endsWith('-base') ? 'background' : undefined;

/** As light as a page in a light theme, and as dark as its text. */
const PALE = 0.7;
const DEEP = 0.1;
/** As good as white, or as black. */
const NEARLY_WHITE = 0.9;
const NEARLY_BLACK = 0.01;

/** Colors that stand for something, or lie over whatever is there, in any theme. */
const FIXED =
  /[^-]-(?:overlay|backdrop|scrim|shadow|handle|swatch|loupe|thumb|knob|slider-button|node|logo|brands?|charts?|avatar|mockup)(?=-|$)|gradient/i;

/**
 * True for an alias that is a palette itself rather than a use of one: a step under another
 * name (`--brand-50` for `--blue-50`), a hue's main step (`--blue` for `--blue-50`), or a step
 * made of channels (`--blue-50` from `--blue-50-rgb`). So is what goes on top of a hue, when
 * that comes from the hue (`--blue-on`). A palette is the same in every theme.
 */
function isPaletteStep(name: string, value: string, hues: Set<string>): boolean {
  const target = value.match(/^var\(\s*(--[\w-]+)\s*\)$/)?.[1];
  const step = name.match(STEP)?.[1];
  // One of a long ramp, wherever it gets its value.
  if (JOINED.test(name) && hues.has(name.replace(JOINED, ''))) return true;
  const isHue = (of: string) => hues.has(of.replace(/-(?:on|contrast)$/, ''));
  if (target && isHue(name) && isHue(target)) return true;
  if (target && ((step && target.match(STEP)?.[1] === step) || target.replace(STEP, '') === name)) return true;
  // The end of a ramp: `--gray-0` is white.
  if (target && step && hues.has(name.replace(STEP, '')) && !STEP.test(target) && isPaletteColor(target, hues)) return true;

  const channels = value.match(/^(?:rgb|hsl|oklch|oklab)a?\(\s*(?:from\s+)?var\(\s*(--[\w-]+?)-(?:rgb|hsl|oklch|oklab|channels)\s*\)/i)?.[1];
  if (channels && (name === channels || name.replace(STEP, '') === channels)) return true;

  // Worked out from its own hue, or what goes on top of one: `--blue-lt`, `--blue-50-invert`, `--blue-fg`.
  const used = [...value.matchAll(/var\(\s*(--[\w-]+)/g)].map((match) => match[1]!);
  for (let cut = name.length; cut > 2; cut = name.lastIndexOf('-', cut - 1)) {
    const hue = name.slice(0, cut);
    if (!isPaletteColor(hue, hues) && !hues.has(hue)) continue;
    const isOwn = !target || /^-(?:on|contrast|invert)$/.test(name.slice(cut));
    if (isOwn && used.every((of) => of === hue || of.startsWith(`${hue}-`))) return true;
    if (target && /^-(?:on|contrast|fg|foreground|invert|content)$/.test(name.slice(cut)) && isPaletteColor(hue, hues)) return true;
  }
  // Worked out from the color it's named after: if that's the same everywhere, it's the one to look at.
  if (!target && used.length === 1 && name.startsWith(`${used[0]}-`)) return true;
  return false;
}

/**
 * Flags color aliases that resolve to the same value in every theme.
 *
 * Every value is a token, so a token linter passes it, and contrast checks pass
 * too: dark text on a light chip is readable even on a dark page. It is still
 * wrong, because the alias skipped the semantic layer and pointed at a primitive,
 * and a primitive never moves between themes. This is the bug that left
 * PitchforkUI's neutral badges light in dark mode.
 *
 * A static foreground on a static background is fine, but only one way around.
 * A tooltip is light on dark in a light theme: it was drawn against the page on
 * purpose and reads the same in both themes, so nothing is said of it. The badge is also a
 * static pair, but dark on light like the page it was drawn for. It only looks
 * right in that theme, so it stays an error.
 */
export function checkThemeStatic(
  layers: ThemeLayers,
  config: OffplumbConfig,
): { findings: Finding[]; stats: Omit<Report['stats'], 'styles'> } {
  const [base, ...others] = config.themes;
  if (!base || others.length === 0) {
    throw new Error('theme-static-color needs at least two themes: a base and one override.');
  }

  const resolver = new ThemeResolver(layers, base.name);
  const themeNames = config.themes.map((theme) => theme.name);
  const allow = config.allow ?? [];

  const names = new Set<string>();
  for (const layer of layers.values()) for (const name of layer.keys()) names.add(name);

  const hues = findHues(names);

  /** The names that another theme sets, by what they start with. */
  const families = new Map<string, number>();
  const familyOf = (name: string) => kebab(name).split('-').slice(0, 5).join('-');
  for (const { name: theme } of others) {
    for (const [name, own] of layers.get(theme)!) {
      if (own !== layers.get(base.name)!.get(name)) families.set(familyOf(name), (families.get(familyOf(name)) ?? 0) + 1);
    }
  }
  /**
   * A token named for text or a surface, with its color written out, that no other theme sets though
   * they set others like it: `--color-bg-critical` beside `--color-bg-surface`.
   */
  const isForgotten = (name: string) => {
    const role = roleOfToken(name);
    if (role !== 'text' && role !== 'background') return false;
    if (isPaletteColor(name, hues, config.palette) || /(?:^|-)(?:on|inverse|inverted|contrast|brand|light|lighter|lightest|dark|darker|darkest)(?:-|$)/.test(kebab(name))) return false;
    if (others.some((theme) => layers.get(theme.name)!.has(name))) return false;
    if ((families.get(familyOf(name)) ?? 0) < 3) return false;
    const value = resolver.resolve(name, base.name).value;
    return isThemeableColor(value) && (role === 'background' ? isPageLike(value) && luminance(value) !== undefined : isTextLike(value));
  };

  const isCandidate = (name: string) => {
    const declaration = resolver.declaration(name, base.name);
    if (!declaration) return false;
    if (config.include?.length) return matchesAny(name, config.include);
    // A package's own tokens are for whoever makes it, unless the config asks about them.
    if (isPackage(declaration.file)) return false;
    // One named for a theme, or for staying the same, says what it's for.
    if (/-(?:light|dark|static)(?:-|$)/.test(kebab(name))) return false;
    if (!declaration.value.includes('var(')) return isForgotten(name);
    return !isPaletteStep(name, declaration.value, hues);
  };

  const resolved = new Map<string, Record<string, string>>();
  const valuesOf = (name: string) => {
    let values = resolved.get(name);
    if (!values) {
      values = Object.fromEntries(
        themeNames.map((theme) => [theme, resolver.resolve(name, theme).value]),
      );
      resolved.set(name, values);
    }
    return values;
  };
  const changes = (values: Record<string, string>) =>
    new Set(Object.values(values)).size > 1;

  // A theme that repeats most of the base is a full copy, so repeating one more says nothing.
  const isSame = (theme: string, name: string) =>
    layers.get(theme)!.get(name)?.value === layers.get(base.name)!.get(name)?.value;
  /** Set by a rule of the theme's own, not by one it shares with the base. */
  const isOwn = (theme: string, name: string) => {
    const own = layers.get(theme)!.get(name);
    return !!own && own !== layers.get(base.name)!.get(name);
  };
  const isCopy = new Map(
    others.map(({ name }) => {
      const set = [...layers.get(name)!.keys()].filter((property) => isOwn(name, property));
      return [name, set.filter((property) => isSame(name, property)).length > set.length / 2];
    }),
  );
  /**
   * The aliases on the way that another theme sets to what they already were. That
   * reached the layer where themes differ, and someone chose not to. Only aliases
   * count: a primitive is expected to be the same everywhere.
   */
  const restatedOn = (name: string) => [
    ...new Set(
      others
        .filter((theme) => !isCopy.get(theme.name))
        .flatMap((theme) =>
          resolver
            .resolve(name, theme.name)
            .chain.filter(
              (step) => isOwn(theme.name, step) && layers.get(theme.name)!.get(step)!.value.includes('var('),
            ),
        ),
    ),
  ];

  /** A surface of the base theme's kind: light in a light theme. One that can't be told may be. */
  const isPageLike = (value: string) => {
    const light = luminance(value);
    return light === undefined || (isDark(base) ? light <= DEEP : light >= PALE);
  };
  const isTextLike = (value: string) => {
    const light = luminance(value);
    return light !== undefined && (isDark(base) ? light >= PALE : light <= DEEP);
  };
  /** Text that can't be read on the base theme's pages, so it's on something else. */
  const isFillText = (value: string) => {
    const light = luminance(value);
    return light !== undefined && (isDark(base) ? light <= NEARLY_BLACK : light >= NEARLY_WHITE);
  };

  const pairs = findPairs(names, config.pairs);
  const isStaticColor = (name: string) => {
    const values = valuesOf(name);
    return isThemeableColor(values[base.name]!) && !changes(values);
  };
  /** True when a pair is drawn the opposite way around from the base theme's pages. */
  const isInverted = (foreground: string, background: string) => {
    const front = luminance(valuesOf(foreground)[base.name]!);
    const back = luminance(valuesOf(background)[base.name]!);
    if (front === undefined || back === undefined) return false;
    return contrast(front, back) >= READABLE && front > back === !isDark(base);
  };
  /**
   * The static other half of a property, and whether the whole pairing holds up. One
   * themed partner is enough to break it: that text moves and its background doesn't.
   */
  const pairing = (name: string) => {
    // A pattern in the config's pairs can take in sizes and shadows; only colors pair up.
    const isColor = (partner: string) => isThemeableColor(valuesOf(partner)[base.name]!);
    const backgrounds = pairs.backgroundsOf(name).filter(isColor);
    const foregrounds = pairs.foregroundsOn(name).filter(isColor);
    const partners = [...new Set([...backgrounds, ...foregrounds])];
    const consistent =
      partners.length > 0 &&
      partners.every(isStaticColor) &&
      backgrounds.every((background) => isInverted(name, background)) &&
      foregrounds.every((foreground) => isInverted(foreground, name));
    // Text that stays put on a background that moves is right if it can be read on all of them.
    const moving = foregrounds.length === 0 ? backgrounds.filter((background) => !isStaticColor(background)) : [];
    const ratiosOn = (others: string[]) => others.flatMap((other) =>
      themeNames.map((theme) => {
        const one = luminance(valuesOf(name)[theme]!);
        const two = luminance(valuesOf(other)[theme]!);
        const ratio = one === undefined || two === undefined ? undefined : contrast(one, two);
        return { other, theme, ratio };
      }),
    );
    const ratios = ratiosOn(moving);
    const readable =
      moving.length > 0 &&
      moving.length === backgrounds.length &&
      ratios.every(({ ratio }) => ratio !== undefined && ratio >= LEGIBLE);
    // What can't be read in the theme it was made in isn't a matter of following the other.
    const all = [...ratios, ...ratiosOn(foregrounds.filter((foreground) => !isStaticColor(foreground)))];
    const lost = all
      .filter(({ other, theme, ratio }) => {
        const inBase = all.find((entry) => entry.other === other && entry.theme === base.name)!.ratio;
        return theme !== base.name && ratio !== undefined && ratio < LEGIBLE && inBase !== undefined && inBase >= LEGIBLE;
      })
      .sort((a, b) => a.ratio! - b.ratio!)[0];
    // Only a light surface is the page's color: text on anything deeper goes with that, wherever it is.
    const isPair = partners.length > 0 && partners.every(isStaticColor);
    const isOnFill = isPair && !(backgrounds.length ? backgrounds : [name]).some((background) => isPageLike(valuesOf(background)[base.name]!));
    return { consistent: consistent || isOnFill, readable, lost, isPair, pairedWith: partners.filter(isStaticColor) };
  };

  // Theme-aware properties outside the checked set, keyed by base value: the tokens
  // a static alias most likely meant to use instead.
  const themeAwareByValue = new Map<string, string[]>();
  for (const name of names) {
    if (config.include?.length && matchesAny(name, config.include)) continue;
    if (!resolver.declaration(name, base.name)) continue;
    const values = valuesOf(name);
    if (!changes(values)) continue;
    const key = values[base.name]!.toLowerCase();
    themeAwareByValue.set(key, [...(themeAwareByValue.get(key) ?? []), name]);
  }

  /** The black behind a dialog. A surface that's black in a light theme is nothing else. */
  const isFixed = (name: string, value: string) =>
    roleOfToken(name) === 'background' && luminance(value) === 0;

  const findings: Finding[] = [];
  let checked = 0;
  let themeAware = 0;
  let consistent = 0;
  let restated = 0;
  let allowed = 0;

  /** What a token set again leaves the same, through it. Listed once, with that token. */
  const from = new Map<string, string[]>();

  for (const name of [...names].sort()) {
    if (!isCandidate(name)) continue;
    const values = valuesOf(name);
    const baseValue = values[base.name]!;
    if (!isThemeableColor(baseValue)) continue;
    // Part of it is set by something else, so who knows what it is.
    if (baseValue.includes('var(')) continue;
    checked++;

    if (changes(values)) {
      themeAware++;
      continue;
    }
    const restatedSteps = restatedOn(name);
    if ([name, ...restatedSteps].some((step) => isAllowed(allow, { rule: THEME_STATIC, name: step }))) {
      allowed++;
      continue;
    }

    const { consistent: isConsistent, readable, lost, isPair, pairedWith } = pairing(name);
    if (readable || isConsistent) {
      consistent++;
      continue;
    }
    const role = roleOfToken(name) ?? roleByEnding(kebab(name));
    const isSurface = role === 'background' && luminance(baseValue) !== undefined && isPageLike(baseValue);
    const isRestated = restatedSteps.length > 0;
    if (isRestated) restated++;
    if (!lost) {
      // Set again to the same thing was decided, unless it left a light surface in a dark theme.
      if (isRestated && (!isSurface || pairedWith.length > 0)) continue;
      // It tints whatever is under it, or stands for something, in any theme.
      if (isTranslucent(baseValue) || FIXED.test(kebab(name)) || isFixed(name, baseValue)) continue;
      // So does a brand's or a status's color, and text too light for a light page is on a fill.
      const isMid = showsOnBoth(baseValue);
      if (!isPair && (isBright(baseValue) || (isMid && !isNeutral(baseValue)))) continue;
      if (!isPair && role === 'text' && isFillText(baseValue)) continue;
    }

    const declaration = resolver.declaration(name, base.name)!;
    // Proven: it can't be read in a theme, or it's a surface or text of the base theme's kind that stays that way.
    const forgotten = !declaration.value.includes('var(') && !config.include?.length;
    const isProven = !!lost || !forgotten && (!isRestated && (isSurface || (role === 'text' && isTextLike(baseValue))));
    const chain = [name, ...resolver.resolve(name, base.name).chain.filter((step) => step !== name)];
    const state = stateOfToken(name);
    const rank = (token: string) => suits(token, role, state) * 2 + Number(token.includes('semantic'));
    const suggestions = (themeAwareByValue.get(baseValue.toLowerCase()) ?? [])
      .filter((token) => suits(token, role, state) >= 0)
      .sort((a, b) => rank(b) - rank(a))
      .slice(0, 3);
    const setAgain = restatedSteps.at(-1);
    if (isRestated && !lost && setAgain !== name && isCandidate(setAgain!)) {
      from.set(setAgain!, [...(from.get(setAgain!) ?? []), name]);
      continue;
    }
    const otherNames = others.map((theme) => theme.name).join(' or ');

    findings.push({
      rule: THEME_STATIC,
      severity: isProven ? 'error' : 'warning',
      property: name,
      message: isRestated && !lost
        ? `${name} is ${baseValue} in every theme, because ${setAgain === name ? 'it' : setAgain} is set ` +
          `again in ${otherNames} and comes to the same value. That may be a decision, but it leaves a light ` +
          `surface there. If it is one, add ${setAgain} to "allow" with a reason; if not, give it its own value there.`
        : forgotten && !lost
        ? `${name} is ${baseValue} in every theme. ${otherNames} sets ${families.get(familyOf(name))} tokens like it and not this one, ` +
          `so it leaves ${role === 'text' ? 'text' : 'a surface'} made for ${base.name} there.`
        : `${name} is ${baseValue} in every theme. Its chain (${chain.join(' → ')}) never ` +
          `reaches a token that ${otherNames} overrides, so it can't follow the theme.` +
          (lost ? ` ${pairs.foregroundsOn(name).includes(lost.other) ? 'With' : 'On'} ${lost.other} its contrast in ${lost.theme} is ${lost.ratio!.toFixed(2)}:1.` : '') +
          (suggestions.length ? ` Did you mean ${suggestions.join(' or ')}?` : '') +
          (pairedWith.length
            ? ` ${pairedWith.join(', ')} is static with it, so move them together.`
            : ''),
      file: declaration.file,
      line: declaration.line,
      endLine: declaration.endLine,
      cause: forgotten && !lost ? `${THEME_STATIC} forgotten` : undefined,
      values,
      chain,
      suggestions,
      pairedWith,
      restated: restatedSteps,
    });
  }

  for (const finding of findings) {
    const others = from.get(finding.property);
    if (!others) continue;
    const named = others.slice(0, 3).join(', ') + (others.length > 3 ? ` and ${others.length - 3} more` : '');
    finding.message += ` It is also why ${named} ${others.length === 1 ? 'is' : 'are'} the same everywhere.`;
  }

  return { findings, stats: { checked, themeAware, consistent, restated, allowed } };
}
