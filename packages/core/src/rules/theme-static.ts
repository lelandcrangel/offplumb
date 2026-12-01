import { isAllowed } from '../allow.js';
import { contrast, isThemeableColor, isVivid, luminance } from '../color.js';
import type { ThemeLayers } from '../css-vars.js';
import { kebab, matchesAny } from '../match.js';
import { findHues, isPaletteColor, STEP } from '../palette.js';
import { findPairs } from '../pairs.js';
import { roleOfToken, stateOfToken, suits } from '../roles.js';
import { ThemeResolver } from '../resolve.js';
import { isDark } from '../scheme.js';
import type { OffplumbConfig, Finding, Report } from '../types.js';

export const THEME_STATIC = 'theme-static-color';

/** Below this, a pair is too close in lightness to say which way around it is. */
const READABLE = 3;
/** The contrast text needs. */
const LEGIBLE = 4.5;
/** What a brand or status color has against both white and a dark page. */
const SHOWS = 2.5;
const WHITE = 1;
const DARK_PAGE = 0.006;

/** A color that stands out on a light page and a dark one, as brand and status colors are chosen to. */
function showsOnBoth(color: string): boolean {
  const light = luminance(color);
  return isVivid(color) && light !== undefined && contrast(light, WHITE) >= SHOWS && contrast(light, DARK_PAGE) >= SHOWS;
}

/**
 * True for an alias that is a palette itself rather than a use of one: a step under another
 * name (`--brand-50` for `--blue-50`), a hue's main step (`--blue` for `--blue-50`), or a step
 * made of channels (`--blue-50` from `--blue-50-rgb`). So is what goes on top of a hue, when
 * that comes from the hue (`--blue-on`). A palette is the same in every theme.
 */
function isPaletteStep(name: string, value: string, hues: Set<string>): boolean {
  const target = value.match(/^var\(\s*(--[\w-]+)\s*\)$/)?.[1];
  const step = name.match(STEP)?.[1];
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
 * A static foreground on a static background is softer, but only one way around.
 * A tooltip is light on dark in a light theme: it was drawn against the page on
 * purpose and reads the same in both themes, so it's a warning. The badge is also a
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

  const isCandidate = (name: string) => {
    const declaration = resolver.declaration(name, base.name);
    if (!declaration) return false;
    if (config.include?.length) return matchesAny(name, config.include);
    // One named for a theme, or for staying the same, says what it's for.
    if (/-(?:light|dark|static)(?:-|$)/.test(kebab(name))) return false;
    return declaration.value.includes('var(') && !isPaletteStep(name, declaration.value, hues);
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
    const ratios = moving.flatMap((background) =>
      themeNames.map((theme) => {
        const front = luminance(valuesOf(name)[theme]!);
        const back = luminance(valuesOf(background)[theme]!);
        const ratio = front === undefined || back === undefined ? undefined : contrast(front, back);
        return { background, theme, ratio };
      }),
    );
    const readable =
      moving.length > 0 &&
      moving.length === backgrounds.length &&
      ratios.every(({ ratio }) => ratio !== undefined && ratio >= LEGIBLE);
    const lost = ratios
      .filter(({ ratio }) => ratio !== undefined && ratio < LEGIBLE)
      .sort((a, b) => a.ratio! - b.ratio!)[0];
    return { consistent, readable, lost, pairedWith: partners.filter(isStaticColor) };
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

    const { consistent: isConsistent, readable, lost, pairedWith } = pairing(name);
    if (readable) {
      consistent++;
      continue;
    }
    const isRestated = !isConsistent && restatedSteps.length > 0;
    if (isConsistent) consistent++;
    else if (isRestated) restated++;

    const declaration = resolver.declaration(name, base.name)!;
    const chain = [name, ...resolver.resolve(name, base.name).chain.filter((step) => step !== name)];
    const role = roleOfToken(name);
    const state = stateOfToken(name);
    const rank = (token: string) => suits(token, role, state) * 2 + Number(token.includes('semantic'));
    const suggestions = (themeAwareByValue.get(baseValue.toLowerCase()) ?? [])
      .filter((token) => suits(token, role, state) >= 0)
      .sort((a, b) => rank(b) - rank(a))
      .slice(0, 3);
    const isMid = !isConsistent && !isRestated && !lost && pairedWith.length === 0 && showsOnBoth(baseValue);
    const setAgain = restatedSteps.at(-1);
    if (isRestated && setAgain !== name && isCandidate(setAgain!)) {
      from.set(setAgain!, [...(from.get(setAgain!) ?? []), name]);
      continue;
    }
    const otherNames = others.map((theme) => theme.name).join(' or ');

    findings.push({
      rule: THEME_STATIC,
      severity: isConsistent || isRestated || isMid ? 'warning' : 'error',
      property: name,
      message: isConsistent
        ? `${name} is ${baseValue} in every theme, and so is ${pairedWith.join(', ')}, its other ` +
          `half. ${isDark(base) ? 'Dark on light in a dark theme' : 'Light on dark in a light theme'} ` +
          `looks like a deliberate inversion that stays readable everywhere. If it is, add it to ` +
          `"allow" with a reason; if not, move both halves to semantic tokens together.`
        : isRestated
        ? `${name} is ${baseValue} in every theme, because ${setAgain === name ? 'it' : setAgain} is set ` +
          `again in ${otherNames} and comes to the same value. That looks like a decision. If it ` +
          `is, add ${setAgain} to "allow" with a reason; if not, give it its own value there.`
        : isMid
        ? `${name} is ${baseValue} in every theme. Its chain (${chain.join(' → ')}) never reaches a token that ` +
          `${otherNames} overrides. It shows on a light page and on a dark one, so it may be deliberate. If it is, add ` +
          `it to "allow" with a reason.` + (suggestions.length ? ` If not, did you mean ${suggestions.join(' or ')}?` : '')
        : `${name} is ${baseValue} in every theme. Its chain (${chain.join(' → ')}) never ` +
          `reaches a token that ${otherNames} overrides, so it can't follow the theme.` +
          (lost ? ` On ${lost.background} its contrast in ${lost.theme} is ${lost.ratio!.toFixed(2)}:1.` : '') +
          (suggestions.length ? ` Did you mean ${suggestions.join(' or ')}?` : '') +
          (pairedWith.length
            ? ` ${pairedWith.join(', ')} is static with it, so move them together.`
            : ''),
      file: declaration.file,
      line: declaration.line,
      endLine: declaration.endLine,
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
