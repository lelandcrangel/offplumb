/** Matches a custom property name against a name or a `*` pattern. */
export function matches(name: string, pattern: string): boolean {
  if (!pattern.includes('*')) return name === pattern;
  const source = pattern
    .split('*')
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
    .join('.*');
  return new RegExp(`^${source}$`).test(name);
}

export const matchesAny = (name: string, patterns: string[]) =>
  patterns.some((pattern) => matches(name, pattern));
