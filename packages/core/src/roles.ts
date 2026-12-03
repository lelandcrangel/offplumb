import { kebab } from './match.js';

/** What a color is for, as far as a name or a property says. */
export type Role = 'text' | 'background' | 'border';

const ROLES: [RegExp, Role][] = [
  [/^(?:text|foreground|fg|label|icon|link)$/, 'text'],
  [/^(?:background|bg|surface|canvas)$/, 'background'],
  [/^(?:border|outline|divider)$/, 'border'],
];

const STATE = /^(?:disabled|hover|active|pressed|selected|focus|focused|invalid|checked|visited|inverse)$/;

/** The words of a token's name, with camel case split. */
const words = (name: string) => kebab(name).split(/[-_]+/).filter(Boolean);

/** The role a token's name gives it. The last word that names one decides: `action-primary-text` is text. */
export function roleOfToken(name: string): Role | undefined {
  let role: Role | undefined;
  for (const word of words(name)) role = ROLES.find(([pattern]) => pattern.test(word))?.[1] ?? role;
  return role;
}

/** The state a token's name limits it to, such as `disabled`. */
export function stateOfToken(name: string): string | undefined {
  return words(name).find((word) => STATE.test(word));
}

const HUE =
  'white|black|gr[ae]y|red|orange|yellow|green|teal|cyan|blue|indigo|violet|purple|pink|lime|amber|emerald|sky|rose|' +
  'fuchsia|magenta|slate|zinc|stone|mauve|sage|olive|sand|ruby|crimson|plum|tomato|jade|grass|mint|iris|gold|bronze|' +
  'brown|navy|maroon|silver|charcoal';
/** The words a name for any use of a color is made of: the palette, shades, roles, statuses and states. */
const GENERAL = new RegExp(
  `^(?:[a-z]?\\d+|(?:dark|light|mid|deep|pale)?(?:${HUE})|colou?rs?|c|clr|palette|base|default|primary|secondary|` +
    'tertiary|accent|brand|neutrals?|contrast|emphasis|semantic|global|core|ref|sys|system|theme|ui|main|normal|' +
    'regular|plain|basic|light|lighter|lightest|dark|darker|darkest|soft|softer|softest|muted?|subtle|strong|stronger|' +
    'bold|bright|brighter|dim|dimmed|faint|pale|deep|vivid|solid|alpha|tint|shade|weak|heavy|low|lower|lowest|high|' +
    'higher|highest|medium|mid|min|max|\\d*x[sl]|sm|md|lg|plus|minus|level|step|scale|elv|elevated|raised|sunken|' +
    'text|foreground|fg|label|icon|link|background|bg|surface|canvas|border|outline|divider|body|page|content|ink|line|' +
    'stroke|fill|font|on|inverse|inverted|reverse|success|warning|warn|danger|error|info|information|caution|note|tip|' +
    'positive|negative|critical|attention|notice|important|hover|active|pressed|focus|focused|disabled|selected|' +
    'checked|visited|invalid|valid|rgb|hsl|transparent|opaque)$',
);

/**
 * Whether a token is named for a thing of its own, such as a callout, the footer or a button, and not for any use
 * of its color. `prefixes` are the first words many names share, such as `ifm` or `mantine`.
 */
export function isForAThing(name: string, prefixes: ReadonlySet<string>): boolean {
  const parts = words(name);
  if (parts.length > 1 && prefixes.has(parts[0]!)) parts.shift();
  return parts.some((word) => !GENERAL.test(word));
}

/**
 * The first word most names share, the system's prefix, such as `mantine`. Only the one: a callout's dozen
 * tokens all start with `callout` too.
 */
export function prefixesOf(names: Iterable<string>): Set<string> {
  const counts = new Map<string, number>();
  for (const name of names) {
    const first = words(name)[0];
    if (first) counts.set(first, (counts.get(first) ?? 0) + 1);
  }
  const [top] = [...counts].sort((a, b) => b[1] - a[1]);
  let total = 0;
  for (const count of counts.values()) total += count;
  return new Set(top && top[1] >= 2 && (top[1] >= 8 || top[1] * 2 > total) ? [top[0]] : []);
}

/** The role a property gives a color, where it gives only one. */
export function roleOfProperty(property: string): Role | undefined {
  const name = property.toLowerCase();
  if (name.startsWith('--')) return roleOfToken(name);
  if (/^(?:color|caret-color|text-decoration(?:-color)?|text-emphasis-color)$/.test(name)) return 'text';
  if (/^background(?:-color|-image)?$/.test(name)) return 'background';
  if (/^(?:border(?:-\w+)*|outline|column-rule)(?:-color)?$/.test(name) && !/radius|width|style|spacing/.test(name)) {
    return 'border';
  }
  return undefined;
}

/**
 * How well a token's name suits a use, higher being better. The value being right says
 * nothing about this: a border token with a background's color is right until the day
 * borders change, and may already be wrong in another theme.
 */
export function suits(name: string, role: Role | undefined, state?: string): number {
  const own = roleOfToken(name);
  let score = 0;
  if (role && own) score += own === role ? 4 : -4;
  const ownState = stateOfToken(name);
  if (ownState && ownState !== state) score -= 3;
  return score;
}
