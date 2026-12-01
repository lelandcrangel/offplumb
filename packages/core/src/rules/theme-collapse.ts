import { isThemeableColor } from '../color.js';
import type { ThemeLayers } from '../css-vars.js';
import { isAllowed } from '../allow.js';
import { isPackage } from '../files.js';
import { kebab, matchesAny } from '../match.js';
import { ThemeResolver } from '../resolve.js';
import type { Finding, OffplumbConfig } from '../types.js';

export const THEME_COLLAPSE = 'theme-collapse';

const BACKGROUND = /^(--.+?)-(?:background|bg|surface)(?:-color)?(?:-(?:rest|(hover|active|pressed|selected|checked|focus)))?$/;

/**
 * Flags two of a component's backgrounds that are told apart in the base theme and are
 * the same color in another.
 *
 * Both follow the theme, and each reads as fine on its own. But a meter's track that is
 * the card's color can't be seen, and a hover that is the resting color does nothing.
 * It happens when a token is picked for its value in one theme: the others were never
 * chosen to go together.
 */
export function checkThemeCollapse(layers: ThemeLayers, config: OffplumbConfig): Finding[] {
  const [base, ...others] = config.themes;
  const resolver = new ThemeResolver(layers, base!.name);
  const allow = config.allow ?? [];

  const backgrounds = [...layers.get(base!.name)!.keys()].flatMap((name) => {
    const { value: written, file } = resolver.declaration(name, base!.name)!;
    if (config.include?.length ? !matchesAny(name, config.include) : !written.includes('var(') || isPackage(file)) {
      return [];
    }
    const match = kebab(name).match(BACKGROUND);
    if (!match || !isThemeableColor(resolver.resolve(name, base!.name).value)) return [];
    return [{ name, stem: match[1]!, state: match[2] }];
  });
  const byStem = new Map<string, typeof backgrounds>();
  for (const background of backgrounds) {
    byStem.set(background.stem, [...(byStem.get(background.stem) ?? []), background]);
  }

  /** What a background is seen against: the plain one it's a state of, or the one its part sits on. */
  const against = ({ stem, state }: (typeof backgrounds)[number]) => {
    const plain = (of: string) => byStem.get(of)?.find((candidate) => !candidate.state);
    if (state) return plain(stem);
    for (let cut = stem.lastIndexOf('-'); cut > 2; cut = stem.lastIndexOf('-', cut - 1)) {
      const container = plain(stem.slice(0, cut));
      if (container) return container;
    }
    return undefined;
  };

  return backgrounds.flatMap((background): Finding[] => {
    const under = against(background);
    if (!under) return [];
    const value = (name: string, theme: string) => resolver.resolve(name, theme).value.toLowerCase();
    if (value(background.name, base!.name) === value(under.name, base!.name)) return [];
    // A theme that names the other one outright means it.
    const isMeant = (theme: string) => resolver.declaration(background.name, theme)!.value.includes(`var(${under.name})`);
    const lost = others.filter(({ name }) => value(background.name, name) === value(under.name, name) && !isMeant(name));
    if (lost.length === 0) return [];
    if (isAllowed(allow, { rule: THEME_COLLAPSE, name: background.name })) return [];

    const declaration = resolver.declaration(background.name, base!.name)!;
    const theme = lost[0]!.name;
    const shared = value(background.name, theme);
    return [
      {
        rule: THEME_COLLAPSE,
        severity: background.state ? 'warning' : 'error',
        property: background.name,
        message:
          `${background.name} and ${under.name} are different in ${base!.name} and both ${shared} in ` +
          `${lost.map(({ name }) => name).join(' and ')}, so ` +
          (background.state ? `its ${background.state} state can't be seen there. ` : `it can't be seen on it there. `) +
          `Pick a token that stays apart from ${under.name} in every theme.`,
        file: declaration.file,
        line: declaration.line,
        endLine: declaration.endLine,
        values: Object.fromEntries(
          config.themes.map(({ name }) => [name, resolver.resolve(background.name, name).value]),
        ),
        chain: resolver.resolve(background.name, theme).chain,
        suggestions: [],
        pairedWith: [under.name],
        restated: [],
      },
    ];
  });
}
