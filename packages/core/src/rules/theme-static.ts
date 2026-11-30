import { isAllowed } from '../allow.js';
import { contrast, isThemeableColor, luminance } from '../color.js';
import type { ThemeLayers } from '../css-vars.js';
import { matchesAny } from '../match.js';
import { findPairs } from '../pairs.js';
import { roleOfToken, stateOfToken, suits } from '../roles.js';
import { ThemeResolver } from '../resolve.js';
import type { OffplumbConfig, Finding, Report, ThemeConfig } from '../types.js';

export const THEME_STATIC = 'theme-static-color';

/** Below this, a pair is too close in lightness to say which way around it is. */
const READABLE = 3;

const isDark = (theme: ThemeConfig) =>
  theme.scheme ? theme.scheme === 'dark' : /dark/i.test(theme.name);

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

  const isCandidate = (name: string) => {
    const declaration = resolver.declaration(name, base.name);
    if (!declaration) return false;
    if (config.include?.length) return matchesAny(name, config.include);
    return declaration.value.includes('var(');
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
  const isCopy = new Map(
    others.map(({ name }) => {
      const set = [...layers.get(name)!.keys()];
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
            .chain.filter((step) => layers.get(theme.name)!.get(step)?.value.includes('var(')),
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
    return { consistent, pairedWith: partners.filter(isStaticColor) };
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

    const { consistent: isConsistent, pairedWith } = pairing(name);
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
    const setAgain = restatedSteps.at(-1);
    const otherNames = others.map((theme) => theme.name).join(' or ');

    findings.push({
      rule: THEME_STATIC,
      severity: isConsistent || isRestated ? 'warning' : 'error',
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
        : `${name} is ${baseValue} in every theme. Its chain (${chain.join(' → ')}) never ` +
          `reaches a token that ${otherNames} overrides, so it can't follow the theme.` +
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

  return { findings, stats: { checked, themeAware, consistent, restated, allowed } };
}
