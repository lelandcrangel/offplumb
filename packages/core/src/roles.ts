/** What a color is for, as far as a name or a property says. */
export type Role = 'text' | 'background' | 'border';

const ROLES: [RegExp, Role][] = [
  [/^(?:text|foreground|fg|label|icon|link)$/, 'text'],
  [/^(?:background|bg|surface|canvas)$/, 'background'],
  [/^(?:border|outline|divider)$/, 'border'],
];

const STATE = /^(?:disabled|hover|active|pressed|selected|focus|focused|invalid|checked|visited|inverse)$/;

/** The words of a token's name, with camel case split. */
const words = (name: string) =>
  name
    .replace(/^--/, '')
    .replace(/([a-z\d])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .split('-');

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
