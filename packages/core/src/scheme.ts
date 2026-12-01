import valueParser from 'postcss-value-parser';
import type { ThemeConfig } from './types.js';

export const isDark = (theme: ThemeConfig) =>
  theme.scheme ? theme.scheme === 'dark' : /dark/i.test(theme.name);

export const hasLightDark = (value: string) => /\blight-dark\(/i.test(value);

/** A value with each `light-dark(a, b)` replaced by the side for the scheme. */
export function pickScheme(value: string, dark: boolean): string {
  const parsed = valueParser(value);
  const pick = (nodes: valueParser.Node[]): string =>
    nodes
      .map((node) => {
        if (node.type !== 'function') return valueParser.stringify(node);
        if (node.value.toLowerCase() !== 'light-dark') return `${node.value}(${pick(node.nodes)})`;
        const comma = node.nodes.findIndex((part) => part.type === 'div' && part.value === ',');
        if (comma === -1) return valueParser.stringify(node);
        return pick(dark ? node.nodes.slice(comma + 1) : node.nodes.slice(0, comma)).trim();
      })
      .join('');
  return pick(parsed.nodes);
}
