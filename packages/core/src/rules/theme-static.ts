import { isThemeableColor } from '../color.js';
import type { ThemeLayers } from '../css-vars.js';
import { matchesAny } from '../match.js';
import { ThemeResolver } from '../resolve.js';
import type { DriftwardenConfig, Finding, Report } from '../types.js';

export const THEME_STATIC = 'theme-static-color';

/**
 * Flags colour aliases that resolve to the same value in every theme.
 *
 * Every value is a token, so a token linter passes it, and contrast checks pass
 * too: dark text on a light chip is readable even on a dark page. It is still
 * wrong, because the alias skipped the semantic layer and pointed at a primitive,
 * and a primitive never moves between themes. This is the bug that left
 * PitchforkUI's neutral badges light in dark mode.
 */
export function checkThemeStatic(layers: ThemeLayers, config: DriftwardenConfig): Report {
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
    if (matchesAny(name, allow.map((entry) => entry.name))) {
      allowed++;
      continue;
    }

    const declaration = resolver.declaration(name, base.name)!;
    const chain = [name, ...resolver.resolve(name, base.name).chain.filter((step) => step !== name)];
    const suggestions = (themeAwareByValue.get(baseValue.toLowerCase()) ?? [])
      .sort((a, b) => Number(b.includes('semantic')) - Number(a.includes('semantic')))
      .slice(0, 3);
    const otherNames = others.map((theme) => theme.name).join(' or ');

    findings.push({
      rule: THEME_STATIC,
      severity: 'error',
      property: name,
      message:
        `${name} is ${baseValue} in every theme. Its chain (${chain.join(' → ')}) never ` +
        `reaches a token that ${otherNames} overrides, so it can't follow the theme.` +
        (suggestions.length ? ` Did you mean ${suggestions.join(' or ')}?` : ''),
      file: declaration.file,
      line: declaration.line,
      values,
      chain,
      suggestions,
    });
  }

  return { findings, stats: { checked, themeAware, allowed } };
}
