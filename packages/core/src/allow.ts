import { matches } from './match.js';
import type { AllowEntry } from './types.js';

/** True when an exception covers this. Every part the exception gives has to match. */
export function isAllowed(
  allow: AllowEntry[],
  found: { rule: string; name?: string; file?: string; value?: string },
): boolean {
  return allow.some((entry) => {
    const parts = (['rule', 'name', 'file', 'value'] as const).filter((part) => entry[part] !== undefined);
    return parts.length > 0 && parts.every((part) => {
      const actual = found[part];
      return actual !== undefined && matches(actual, entry[part]!);
    });
  });
}
