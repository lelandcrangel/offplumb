import { dirname, resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { loadThemeLayers, type ThemeLayers } from './css-vars.js';
import { checkThemeStatic } from './rules/theme-static.js';
import { loadTokenLayers } from './tokens.js';
import type { OffplumbConfig, Report } from './types.js';

/** Runs every rule. Today that is one; this is where the next ones plug in. */
export function check(config: OffplumbConfig): Report {
  return checkThemeStatic(loadLayers(config), config);
}

/** Every custom property, by theme, from the token files and then the CSS over them. */
export function loadLayers(config: OffplumbConfig): ThemeLayers {
  const layers = config.tokens?.length || config.themes.some((theme) => theme.tokens?.length)
    ? loadTokenLayers(config.tokens ?? [], config.themes, config.tokenPrefix)
    : new Map(config.themes.map((theme) => [theme.name, new Map()]));
  for (const [theme, declarations] of loadThemeLayers(config.css ?? [], config.themes)) {
    for (const [name, declaration] of declarations) layers.get(theme)!.set(name, declaration);
  }
  // A theme nothing declares would make every alias look static, so it's a mistake in the config.
  for (const theme of config.themes) {
    if (layers.get(theme.name)!.size === 0) {
      throw new Error(
        `The "${theme.name}" theme declares nothing. Check its selector, valueAt or tokens in the config.`,
      );
    }
  }
  return layers;
}

/** Loads a JSON config, resolving its CSS paths relative to the config file. */
export function loadConfig(path: string): OffplumbConfig {
  const absolute = resolve(path);
  const raw = JSON.parse(readFileSync(absolute, 'utf8')) as OffplumbConfig;
  for (const key of ['css', 'tokens'] as const) {
    if (raw[key] !== undefined && !Array.isArray(raw[key])) {
      throw new Error(`${path}: "${key}" must be a list of files.`);
    }
  }
  if (!raw.css?.length && !raw.tokens?.length && !raw.themes?.some?.((theme) => theme.tokens?.length)) {
    throw new Error(`${path}: list at least one file under "css" or "tokens".`);
  }
  if (!Array.isArray(raw.themes) || raw.themes.length < 2) {
    throw new Error(`${path}: "themes" needs a base theme and at least one override.`);
  }
  for (const entry of raw.allow ?? []) {
    if (!entry.reason?.trim()) throw new Error(`${path}: allow entry ${entry.name} has no reason.`);
  }
  for (const pair of raw.pairs ?? []) {
    if (!pair.foreground || !pair.background) {
      throw new Error(`${path}: every "pairs" entry needs a foreground and a background.`);
    }
    if (pair.background.includes('*')) {
      throw new Error(`${path}: the pair background ${pair.background} must be one property, not a pattern.`);
    }
  }
  const files = (list: string[] | undefined) => list?.map((file) => resolve(dirname(absolute), file));
  return {
    ...raw,
    css: files(raw.css),
    tokens: files(raw.tokens),
    themes: raw.themes.map((theme) => ({ ...theme, tokens: files(theme.tokens) })),
  };
}

/** Share of checked color aliases that follow the theme, or have a reason not to, 0–100. */
export function healthScore(report: Report): number {
  const { checked, themeAware, consistent, restated, allowed } = report.stats;
  if (checked === 0) return 100;
  return Math.round(((themeAware + consistent + restated + allowed) / checked) * 100);
}
