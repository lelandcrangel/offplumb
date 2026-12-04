/** A theme is the selectors whose custom-property declarations override the base theme's. */
export interface ThemeConfig {
  name: string;
  /** Where `css` declares it, e.g. `[data-theme='dark']`, or a list where it's in more than one place. */
  selector?: string | string[];
  /**
   * Where a token in `tokens` keeps this theme's value, as a key or a path of keys:
   * `["$extensions", "mode", "dark"]`.
   */
  valueAt?: string | string[];
  /** The media query `css` declares it in, e.g. `(prefers-color-scheme: dark)`. */
  media?: string;
  /** CSS files that are only for this theme. */
  css?: string[];
  /** Token files that hold this theme's values. */
  tokens?: string[];
  /** Whether its pages are light or dark. Default: dark if the name says so, else light. */
  scheme?: 'light' | 'dark';
}

/** Says which background a foreground sits on, where the names alone don't. */
export interface PairConfig {
  /** A custom property name, or a pattern with `*` wildcards. */
  foreground: string;
  /** A custom property name. */
  background: string;
}

export type ScaleName =
  | 'space'
  | 'radius'
  | 'fontSize'
  | 'iconSize'
  | 'fontWeight'
  | 'lineHeight'
  | 'duration'
  | 'easing'
  | 'shadow'
  | 'zIndex';

/** An exception. Every part given has to match. */
export interface AllowEntry {
  /** A custom property name, or a pattern with `*` wildcards. */
  name?: string;
  /** A rule's name. */
  rule?: string;
  /** A file's path from the config, or a pattern with `*` wildcards. */
  file?: string;
  /** The value as written, or a pattern with `*` wildcards. */
  value?: string;
  /** Why this is intentional. Required, so an exception explains itself in review. */
  reason: string;
}

export interface OffplumbConfig {
  /**
   * CSS files that declare the tokens and aliases. `@import`s are followed. A script is read for its css`` templates
   * and for what a Mantine theme in it makes Mantine set.
   */
  css?: string[];
  /**
   * Design-token JSON, as files or directories: DTCG or Style Dictionary. Where `css`
   * declares the same name, the CSS wins.
   */
  tokens?: string[];
  /** The prefix the build puts on every token's name. */
  tokenPrefix?: string;
  /** The first theme is the base; every other theme inherits from it and overrides. */
  themes: ThemeConfig[];
  /**
   * Custom properties to check, as names or `*` patterns (e.g. `--pf-*`).
   * Defaults to every alias, meaning every property whose value references another, other
   * than those of a package in `node_modules`.
   */
  include?: string[];
  /** Other code that sets custom properties, read for their names and not checked. */
  reads?: string[];
  /** Names or patterns of palette colors that aren't named as `--gray-100` or `--black` are. */
  palette?: string[];
  allow?: AllowEntry[];
  /**
   * Component styles to check, as files or directories: CSS, css`` templates, JSX
   * `style` objects, and styles in HTML, Vue, Svelte and Astro.
   */
  styles?: string[];
  /** The names of the tokens on each scale, where the usual names don't fit. */
  scales?: Partial<Record<ScaleName, string[]>>;
  /** How many pixels a rem is. Default: 16. */
  rem?: number;
  /** Where `allow`'s file patterns start from. `loadConfig` sets it to the config's directory. */
  root?: string;
  /** Foregrounds whose background can't be told from their names. */
  pairs?: PairConfig[];
}

export type Severity = 'error' | 'warning';

export interface Finding {
  rule: string;
  severity: Severity;
  /** The custom property, or for component styles the CSS property. */
  property: string;
  /** For component styles, the value as written. */
  value?: string;
  message: string;
  file: string;
  line: number;
  /** Where the declaration ends, when it runs over several lines. */
  endLine: number;
  /** The token a component style names, for the rules about one. */
  token?: string;
  /**
   * More often than not it's meant: a color that stays the same in every theme. Worth a look in what
   * has just been written, and too many to look through in a whole project.
   */
  maybe?: boolean;
  /** What findings with one cause have in common, for saying it once. */
  cause?: string;
  /** In a diff, the tokens it changed that led to this on a line it didn't. */
  because?: string[];
  /** The fully resolved value in each theme. */
  values: Record<string, string>;
  /** Every custom property the base theme's value passed through, in order. */
  chain: string[];
  /** Theme-aware properties that match this one's value in the base theme. */
  suggestions: string[];
  /** The static foregrounds or backgrounds it's paired with. */
  pairedWith: string[];
  /** The aliases on the way that a theme sets again, to the same thing. */
  restated: string[];
}

export interface Report {
  findings: Finding[];
  stats: {
    /** Color aliases checked. */
    checked: number;
    /** Of those, how many change between themes. */
    themeAware: number;
    /** Same in every theme, but with their foreground or background, as one inverted pair. */
    consistent: number;
    /** Same in every theme because a theme says so: it sets an alias to the base's value again. */
    restated: number;
    allowed: number;
    /** Component style declarations a rule had something to say about, good or bad. */
    styles: { checked: number; errors: number; warnings: number; allowed: number };
  };
  /** How many findings that are more often meant than not were left out. */
  maybes?: number;
  /** Styles that couldn't be read. */
  unreadable: { file: string; line: number; reason: string }[];
  /** When only a diff is checked: what it's against, and what was left out. */
  diff?: {
    base: string;
    /** Findings the diff has nothing to do with. */
    elsewhere: number;
    /** The changed files that were checked. */
    files: string[];
    /** Files git doesn't track, whose changes a diff can't show. */
    untracked: string[];
    /** Why the tokens at the base couldn't be read, if they couldn't. */
    baseUnreadable?: string;
  };
}
