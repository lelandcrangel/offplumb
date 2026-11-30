const COLOR_FUNCTION = /^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/i;
const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/** Keywords that look the same in every theme on purpose. */
const THEME_NEUTRAL = new Set(['transparent', 'currentcolor', 'inherit', 'initial', 'unset', 'none']);

/** True when a resolved value is a single colour that a theme could reasonably change. */
export function isThemeableColor(value: string): boolean {
  const trimmed = value.trim();
  if (THEME_NEUTRAL.has(trimmed.toLowerCase())) return false;
  if (/^light-dark\(/i.test(trimmed)) return false; // switches with color-scheme on its own
  return HEX.test(trimmed) || COLOR_FUNCTION.test(trimmed);
}
