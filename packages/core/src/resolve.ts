import type { Declaration, ThemeLayers } from './css-vars.js';

export interface Resolution {
  value: string;
  /** Custom properties visited, in order. */
  chain: string[];
  /** References with no declaration and no fallback, or that formed a cycle. */
  unresolved: string[];
}

/**
 * Resolves custom properties for one theme: a theme's own declaration if it has
 * one, otherwise the base theme's. That is how `[data-theme='dark']` over `:root`
 * behaves in the browser.
 */
export class ThemeResolver {
  constructor(
    private readonly layers: ThemeLayers,
    private readonly baseTheme: string,
  ) {}

  declaration(name: string, theme: string): Declaration | undefined {
    return this.layers.get(theme)?.get(name) ?? this.layers.get(this.baseTheme)?.get(name);
  }

  resolve(name: string, theme: string): Resolution {
    const result: Resolution = { value: '', chain: [], unresolved: [] };
    result.value = this.reference(name, undefined, theme, result, []);
    return result;
  }

  resolveValue(value: string, theme: string): Resolution {
    const result: Resolution = { value: '', chain: [], unresolved: [] };
    result.value = this.substitute(value, theme, result, []);
    return result;
  }

  private reference(
    name: string,
    fallback: string | undefined,
    theme: string,
    result: Resolution,
    stack: string[],
  ): string {
    if (stack.includes(name)) {
      result.unresolved.push(name);
      return `var(${name})`;
    }
    const declaration = this.declaration(name, theme);
    if (declaration) {
      if (!result.chain.includes(name)) result.chain.push(name);
      return this.substitute(declaration.value, theme, result, [...stack, name]);
    }
    if (fallback !== undefined) return this.substitute(fallback, theme, result, stack);
    result.unresolved.push(name);
    return `var(${name})`;
  }

  /** Replaces every `var(--name, fallback)` in a value, recursively. */
  private substitute(value: string, theme: string, result: Resolution, stack: string[]): string {
    let out = '';
    let index = 0;
    while (index < value.length) {
      const start = value.indexOf('var(', index);
      if (start === -1) {
        out += value.slice(index);
        break;
      }
      out += value.slice(index, start);

      let depth = 0;
      let comma = -1;
      let end = start + 3;
      for (; end < value.length; end++) {
        const char = value[end];
        if (char === '(') depth++;
        else if (char === ')') {
          depth--;
          if (depth === 0) break;
        } else if (char === ',' && depth === 1 && comma === -1) comma = end;
      }

      const name = value.slice(start + 4, comma === -1 ? end : comma).trim();
      const fallback = comma === -1 ? undefined : value.slice(comma + 1, end).trim();
      out += this.reference(name, fallback, theme, result, stack);
      index = end + 1;
    }
    return out.replace(/\s+/g, ' ').trim();
  }
}
