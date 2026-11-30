import { colorKey, isThemeableColor } from './color.js';
import { loadLayers } from './check.js';
import { matches } from './match.js';
import { ThemeResolver } from './resolve.js';
import { Scales, scalesOf } from './scales.js';
import { NAMED_COLORS } from './named-colors.js';
import type { OffplumbConfig, ScaleName } from './types.js';

export interface TokenQuery {
  /** A value to find the token for, as it would be written: `8px`, `#334155`. */
  value?: string;
  /** The CSS property it's for, which decides the scale. */
  property?: string;
  /** Part of a name, or a pattern with `*`. */
  search?: string;
}

export interface TokenMatch {
  name: string;
  /** The resolved value in each theme. */
  values: Record<string, string>;
  scales: ScaleName[];
  /** False for a color that is the same in every theme. */
  followsTheme: boolean;
  /** False when nothing has the value asked for and this is only the nearest. */
  exact: boolean;
}

/** Finds the tokens that fit a value, a property or a name, the best first. */
export function findTokens(config: OffplumbConfig, query: TokenQuery): TokenMatch[] {
  const layers = loadLayers(config);
  const base = config.themes[0]!.name;
  const resolver = new ThemeResolver(layers, base);
  const names = [...new Set([...layers.values()].flatMap((layer) => [...layer.keys()]))];
  const scales = new Scales(names, resolver, base, config.scales, config.rem);

  const describe = (name: string, exact: boolean): TokenMatch => {
    const values = Object.fromEntries(
      config.themes.map((theme) => [theme.name, resolver.resolve(name, theme.name).value]),
    );
    return {
      name,
      values,
      scales: scales.of(name),
      followsTheme: new Set(Object.values(values)).size > 1,
      exact,
    };
  };

  const wanted = query.property ? scalesOf(query.property.toLowerCase()) : [];
  const search = query.search?.toLowerCase();
  const named = (name: string) => {
    if (!search) return true;
    const lower = name.toLowerCase();
    return search.includes('*') ? matches(lower, search) : lower.includes(search);
  };

  let found: TokenMatch[];
  const { value } = query;
  if (value && (isThemeableColor(value) || NAMED_COLORS.has(value.toLowerCase()))) {
    const key = colorKey(value);
    found = names
      .filter((name) => {
        const resolved = resolver.resolve(name, base).value;
        return isThemeableColor(resolved) && colorKey(resolved) === key;
      })
      .map((name) => describe(name, true));
  } else if (value) {
    const on = wanted.length ? wanted : (Object.keys(scales.all()) as ScaleName[]);
    found = on.flatMap((scale) => scales.matching(scale, value).map((token) => describe(token.name, true)));
    if (found.length === 0) {
      found = wanted.flatMap((scale) => {
        const near = scales.nearest(scale, value);
        return near ? [describe(near.name, false)] : [];
      });
    }
  } else if (wanted.length) {
    found = wanted.flatMap((scale) => scales.on(scale).map((token) => describe(token.name, true)));
  } else {
    found = names.map((name) => describe(name, true));
  }

  const rank = (match: TokenMatch) =>
    Number(match.followsTheme) * 2 + Number(match.name.includes('semantic'));
  const seen = new Set<string>();
  return found
    .filter((match) => named(match.name) && !seen.has(match.name) && seen.add(match.name))
    .sort((a, b) => rank(b) - rank(a));
}
