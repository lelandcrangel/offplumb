import { kebab, matchesAny } from './match.js';
import { NAMED_COLORS } from './named-colors.js';

/** The end of a palette step's name: `-500`, `-40a`, `-a3`. */
export const STEP = /-(a?\d{1,4}a?)$/;
/** One that's run together with the hue, as in `--neutral90`. */
export const JOINED = /(?<=[a-z])(\d{1,3})$/;

const HUES = new Set([
  ...NAMED_COLORS,
  ...('slate zinc stone mauve sage sand bronze gold amber emerald jade grass mint sky cobalt iris ruby rose ink ' +
    'charcoal cream onyx').split(' '),
]);

/** The names that come in numbered steps: `--blue`, with `--blue-50` to `--blue-900`. */
export function findHues(names: Iterable<string>): Set<string> {
  const steps = new Map<string, number>();
  for (const name of names) {
    if (STEP.test(name)) steps.set(name.replace(STEP, ''), (steps.get(name.replace(STEP, '')) ?? 0) + 1);
  }
  const joined = new Map<string, number>();
  for (const name of names) {
    if (JOINED.test(name)) joined.set(name.replace(JOINED, ''), (joined.get(name.replace(JOINED, '')) ?? 0) + 1);
  }
  return new Set([
    ...[...steps].filter(([, count]) => count >= 3).map(([hue]) => hue),
    // More of these, since `--heading1` to `--heading6` isn't a hue.
    ...[...joined].filter(([, count]) => count >= 8).map(([hue]) => hue),
  ]);
}

/**
 * True for a color of the palette, such as `--gray-100` or `--black`, as opposed to one named for
 * a use, such as `--border-focus`. A use may well be the same in every theme.
 */
export function isPaletteColor(name: string, hues: Set<string>, configured: string[] = []): boolean {
  if (matchesAny(name, configured)) return true;
  if (STEP.test(name) && hues.has(name.replace(STEP, ''))) return true;
  if (JOINED.test(name) && hues.has(name.replace(JOINED, ''))) return true;
  const words = kebab(name).replace(STEP, '').replace(/^--/, '').split('-');
  while (words.length > 1 && /^(?:light|lighter|lightest|dark|darker|darkest)$/.test(words.at(-1)!)) words.pop();
  return HUES.has(words.at(-1)!.replace(/\d+$/, ''));
}
