import { isAllowed } from '../allow.js';
import { colorKey, isThemeableColor } from '../color.js';
import type { ThemeLayers } from '../css-vars.js';
import { isPackage } from '../files.js';
import { matchesAny } from '../match.js';
import { ThemeResolver } from '../resolve.js';
import type { StyleDeclaration } from '../styles.js';
import type { Finding, OffplumbConfig } from '../types.js';

export const STALE_TWIN = 'stale-twin';

const CHANNELS = /^(\d{1,3})(?:\s*,\s*|\s+)(\d{1,3})(?:\s*,\s*|\s+)(\d{1,3})$/;

/** What's wrong with a color's channels, if they're another color's. */
function differs(name: string, color: string, written: string, value: string, where: string) {
  const channels = written.match(CHANNELS);
  // Only where both are plain colors, so that being different means something.
  if (!channels || !isThemeableColor(value) || !/^\d+ \d+ \d+$/.test(colorKey(value))) return undefined;
  if (colorKey(`rgb(${channels.slice(1).join(', ')})`) === colorKey(value)) return undefined;
  const right = colorKey(value).split(' ').join(', ');
  return {
    right,
    message:
      `${name} is ${written}${where}, and ${color} is ${value} there, which is ${right}. ` +
      `Whatever is made from the channels is another color. Change one of them, or make one from the other.`,
  };
}

const twinOf = (name: string) => name.match(/^(--.+)-(?:rgb|channels)$/)?.[1];

/**
 * Flags a color's channels that aren't the color's any more: `--bg-rgb: 18, 18, 18` beside
 * `--bg: #1e1e1e`.
 *
 * The two are one color written twice, the second so that it can be made see-through. Nothing
 * keeps them together, and where they come apart it's usually in one theme only, or in a
 * variant set by a class that no theme in the config names: so each rule that sets both is
 * looked at too.
 */
export function checkStaleTwins(layers: ThemeLayers, config: OffplumbConfig, rules: StyleDeclaration[] = []): Finding[] {
  const base = config.themes[0]!.name;
  const resolver = new ThemeResolver(layers, base);
  const findings: Finding[] = [];
  const seen = new Set<string>();
  const report = (
    name: string,
    color: string,
    { file, line, endLine }: { file: string; line: number; endLine: number },
    found: ReturnType<typeof differs>,
    values: Record<string, string>,
  ) => {
    if (!found || seen.has(`${file}:${line}`)) return;
    if (config.include?.length ? !matchesAny(name, config.include) : isPackage(file)) return;
    if (isAllowed(config.allow ?? [], { rule: STALE_TWIN, name })) return;
    seen.add(`${file}:${line}`);
    findings.push({
      rule: STALE_TWIN,
      severity: 'error',
      property: name,
      message: found.message,
      file,
      line,
      endLine,
      values,
      chain: [name],
      suggestions: [found.right],
      pairedWith: [color],
      restated: [],
    });
  };

  for (const { name: theme } of config.themes) {
    for (const [name, declaration] of layers.get(theme)!) {
      const color = twinOf(name);
      if (!color || !resolver.declaration(color, theme)) continue;
      const found = differs(name, color, resolver.resolve(name, theme).value, resolver.resolve(color, theme).value, ` in ${theme}`);
      const values = Object.fromEntries(config.themes.map((each) => [each.name, resolver.resolve(name, each.name).value]));
      report(name, color, declaration, found, values);
    }
  }
  for (const declaration of rules) {
    const color = twinOf(declaration.property);
    const other = color && declaration.siblings.filter(({ property }) => property === color).at(-1);
    if (color && other) report(declaration.property, color, declaration, differs(declaration.property, color, declaration.value, other.value, ''), {});
  }
  return findings;
}
