import { COLOR_NAMES } from './named-colors.js';

const COLOR_FUNCTION = /^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/i;
const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/** Keywords that look the same in every theme on purpose. */
const THEME_NEUTRAL = new Set(['transparent', 'currentcolor', 'inherit', 'initial', 'unset', 'none']);

/** True when a resolved value is a single color that a theme could reasonably change. */
export function isThemeableColor(value: string): boolean {
  const trimmed = value.trim();
  if (THEME_NEUTRAL.has(trimmed.toLowerCase())) return false;
  if (/^light-dark\(/i.test(trimmed)) return false; // switches with color-scheme on its own
  if (/\(\s*from\s+(?:currentcolor|var\()/i.test(trimmed)) return false; // worked out from another color
  if (alphaOf(trimmed) === 0) return false; // nothing to see, whatever color it is
  return HEX.test(trimmed) || COLOR_NAMES.has(trimmed.toLowerCase()) || (COLOR_FUNCTION.test(trimmed) && isOneCall(trimmed));
}

/** How opaque a color is, 0–1, where the text says. */
export function alphaOf(value: string): number | undefined {
  if (HEX.test(value)) {
    const digits = value.slice(1);
    if (digits.length === 4) return parseInt(digits[3]! + digits[3]!, 16) / 255;
    if (digits.length === 8) return parseInt(digits.slice(6), 16) / 255;
    return 1;
  }
  const call = value.match(/^(?:rgb|hsl|hwb|lab|lch|oklab|oklch|color)a?\(([^()]*)\)$/i);
  if (!call) return undefined;
  const [channels, alpha] = call[1]!.split('/');
  const last = alpha ?? (channels!.split(',').length === 4 ? channels!.split(',')[3] : undefined);
  return last === undefined ? 1 : unit(last.trim(), 1);
}

/** Translucent black or white, which darkens or lightens whatever is under it in any theme. */
export function isShade(value: string): boolean {
  const trimmed = value.trim().toLowerCase();
  const alpha = alphaOf(trimmed);
  if (alpha === undefined || alpha >= 1) return false;
  if (HEX.test(trimmed)) return /^#(?:0{3}|f{3}|0{6}|f{6})(?:.|..)$/.test(trimmed);
  return /^rgba?\(\s*(?:0[\s,]+0[\s,]+0|255[\s,]+255[\s,]+255)[\s,/]/.test(trimmed);
}

/** True when the first call closes at the end, so `rgb(0 0 0) 0 1px 2px` isn't a color. */
function isOneCall(value: string): boolean {
  let depth = 0;
  for (let index = value.indexOf('('); index < value.length; index++) {
    if (value[index] === '(') depth++;
    else if (value[index] === ')' && --depth === 0) return index === value.length - 1;
  }
  return false;
}

interface ColorObject {
  colorSpace: string;
  components: unknown[];
  alpha?: unknown;
}

/** The DTCG color module's object form. */
export function isColorObject(value: unknown): value is ColorObject {
  const object = value as Partial<ColorObject> | null;
  return typeof object?.colorSpace === 'string' && Array.isArray(object.components);
}

/** Writes a DTCG color as CSS: hex when it's plain sRGB, which is how people know it. */
export function cssColor({ colorSpace, components, alpha = 1 }: ColorObject): string {
  const parts = components.map((part) => (typeof part === 'number' ? part : 'none'));
  const suffix = alpha === 1 ? '' : ` / ${String(alpha)}`;
  const call = (name: string, values: unknown[]) => `${name}(${values.join(' ')}${suffix})`;
  const percent = (part: unknown) => (typeof part === 'number' ? `${part}%` : part);

  switch (colorSpace) {
    case 'srgb': {
      const bytes = parts.map((part) => (typeof part === 'number' ? Math.round(part * 255) : part));
      const inGamut = bytes.every((byte) => typeof byte === 'number' && byte >= 0 && byte <= 255);
      if (!inGamut || alpha !== 1) return call('rgb', bytes);
      return `#${bytes.map((byte) => byte.toString(16).padStart(2, '0')).join('')}`;
    }
    case 'hsl':
    case 'hwb':
      return call(colorSpace, [parts[0], percent(parts[1]), percent(parts[2])]);
    case 'lab':
    case 'lch':
    case 'oklab':
    case 'oklch':
      return call(colorSpace, parts);
    default:
      return call('color', [colorSpace, ...parts]);
  }
}

type LinearRgb = [red: number, green: number, blue: number];

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const toByte = (channel: number) =>
  Math.round(255 * (channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055));

const toLinear = (channel: number) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

function parseHex(hex: string): LinearRgb | undefined {
  let digits = hex.slice(1);
  if (digits.length <= 4) digits = [...digits].map((digit) => digit + digit).join('');
  if (digits.length === 8 && digits.slice(6).toLowerCase() !== 'ff') return undefined;
  const channel = (at: number) => toLinear(parseInt(digits.slice(at, at + 2), 16) / 255);
  return [channel(0), channel(2), channel(4)];
}

/** A number or percentage, scaled so that `whole` (or 100%) becomes 1. */
function unit(part: string, whole: number): number {
  return part.endsWith('%') ? parseFloat(part) / 100 : parseFloat(part) / whole;
}

const TURN: Record<string, number> = { deg: 360, grad: 400, rad: 2 * Math.PI, turn: 1 };

function hueDegrees(part: string): number {
  if (part === 'none') return 0;
  const angle = part.match(/^([-+.\de]+?)(deg|grad|rad|turn)?$/i);
  if (!angle) return NaN;
  const degrees = (parseFloat(angle[1]!) / TURN[(angle[2] ?? 'deg').toLowerCase()]!) * 360;
  return ((degrees % 360) + 360) % 360;
}

function hslToLinear(hue: number, saturation: number, lightness: number): LinearRgb {
  const spread = saturation * Math.min(lightness, 1 - lightness);
  const channel = (offset: number) => {
    const k = (offset + hue / 30) % 12;
    return toLinear(clamp(lightness - spread * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [channel(0), channel(8), channel(4)];
}

function oklabToLinear(lightness: number, a: number, b: number): LinearRgb {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

function parseOpaque(value: string): LinearRgb | undefined {
  const trimmed = value.trim().toLowerCase();
  const named = COLOR_NAMES.get(trimmed);
  if (named) return parseHex(named);
  if (HEX.test(trimmed)) return parseHex(trimmed);

  const call = trimmed.match(/^(rgb|hsl|oklab|oklch)a?\(([^()]*)\)$/);
  if (!call) return undefined;
  const parts = call[2]!.split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3 || parts.length > 4) return undefined;
  if (parts[3] !== undefined && unit(parts[3], 1) !== 1) return undefined;

  const [first, second, third] = parts.map((part) => (part === 'none' ? '0' : part)) as [
    string,
    string,
    string,
  ];
  let rgb: LinearRgb;
  if (call[1] === 'rgb') {
    rgb = [first, second, third].map((part) => toLinear(clamp(unit(part, 255)))) as LinearRgb;
  } else if (call[1] === 'hsl') {
    rgb = hslToLinear(hueDegrees(first), clamp(unit(second, 100)), clamp(unit(third, 100)));
  } else if (call[1] === 'oklab') {
    const axis = (part: string) => (part.endsWith('%') ? unit(part, 1) * 0.4 : parseFloat(part));
    rgb = oklabToLinear(unit(first, 1), axis(second), axis(third));
  } else {
    const chroma = second.endsWith('%') ? unit(second, 1) * 0.4 : parseFloat(second);
    const radians = (hueDegrees(third) * Math.PI) / 180;
    rgb = oklabToLinear(unit(first, 1), chroma * Math.cos(radians), chroma * Math.sin(radians));
  }
  return rgb.every(Number.isFinite) ? rgb : undefined;
}

/** One spelling for every way of writing an opaque color, to tell when two are the same. */
export function colorKey(value: string): string {
  const rgb = parseOpaque(value);
  return rgb
    ? rgb.map(toByte).join(' ')
    : value.toLowerCase().replace(/\s+/g, '');
}

/**
 * WCAG relative luminance, 0–1. Undefined when the value can't be known from the
 * text alone: it's translucent, or in a form this doesn't parse.
 */
export function luminance(value: string): number | undefined {
  const rgb = parseOpaque(value);
  return rgb && 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

/** True for a color with a hue to speak of, rather than a gray. */
export function isVivid(value: string): boolean {
  const rgb = parseOpaque(value);
  return !!rgb && (Math.max(...rgb) - Math.min(...rgb)) / Math.max(...rgb, 0.001) > 0.6;
}

const WHITE_PAGE = 1;
const DARK_PAGE = 0.006;
/** What anything that isn't text needs against a page, by WCAG 1.4.11. */
const SHOWS = 3;

/** A color from the middle, which can be told from a light page and from a dark one. */
export function showsOnBoth(value: string): boolean {
  const light = luminance(value);
  return light !== undefined && contrast(light, WHITE_PAGE) >= SHOWS && contrast(light, DARK_PAGE) >= SHOWS;
}

/** True for a color that lets what's under it through. */
export const isTranslucent = (value: string) =>
  (alphaOf(value.trim()) ?? 1) < 1 ||
  /\btransparent\b/i.test(value) ||
  // An opacity worked out from others, as in `hsl(0deg 0% 100% / var(--faint))`.
  /^[a-z]+\([^()]*(?:\([^()]*\)[^()]*)*\/\s*[^)]/i.test(value.trim()) && !/\/\s*(?:1|100%)\s*\)$/.test(value.trim());

/** A color with its transparency left out. */
export function withoutAlpha(value: string): string {
  const trimmed = value.trim().toLowerCase();
  if (HEX.test(trimmed)) return trimmed.length === 5 ? trimmed.slice(0, 4) : trimmed.slice(0, 7);
  const call = trimmed.match(/^([a-z]+)\(([^()]*)\)$/);
  if (!call) return trimmed;
  const channels = call[2]!.split('/')[0]!.split(/[\s,]+/).filter(Boolean);
  return `${call[1]!.replace(/^(rgb|hsl)a$/, '$1')}(${channels.slice(0, 3).join(' ')})`;
}

/** True for a color too gray to be a brand's or a status's, however see-through. */
export function isNeutral(value: string): boolean {
  const rgb = parseOpaque(withoutAlpha(value));
  if (!rgb) return false;
  const bytes = rgb.map(toByte);
  return Math.max(...bytes) - Math.min(...bytes) <= 12;
}

/** True for a vivid color that isn't as dark as a page or its text. */
export const isBright = (value: string) => isVivid(value) && luminance(value)! > 0.18;

/** WCAG contrast ratio of two luminances, 1–21. */
export function contrast(a: number, b: number): number {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
