/** A theme is a selector whose custom-property declarations override the base theme's. */
export interface ThemeConfig {
  name: string;
  selector: string;
}

export interface AllowEntry {
  /** A custom property name, or a pattern with `*` wildcards. */
  name: string;
  /** Why this is intentional. Required, so an exception explains itself in review. */
  reason: string;
}

export interface DriftwardenConfig {
  /** CSS files that declare the tokens and aliases. `@import`s are followed. */
  css: string[];
  /** The first theme is the base; every other theme inherits from it and overrides. */
  themes: ThemeConfig[];
  /**
   * Custom properties to check, as names or `*` patterns (e.g. `--pf-*`).
   * Defaults to every alias, meaning every property whose value references another.
   */
  include?: string[];
  allow?: AllowEntry[];
}

export type Severity = 'error' | 'warning';

export interface Finding {
  rule: string;
  severity: Severity;
  property: string;
  message: string;
  file: string;
  line: number;
  /** The fully resolved value in each theme. */
  values: Record<string, string>;
  /** Every custom property the base theme's value passed through, in order. */
  chain: string[];
  /** Theme-aware properties that match this one's value in the base theme. */
  suggestions: string[];
}

export interface Report {
  findings: Finding[];
  stats: {
    /** Colour aliases checked. */
    checked: number;
    /** Of those, how many change between themes. */
    themeAware: number;
    allowed: number;
  };
}
