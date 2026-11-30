import { dirname, resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { loadThemeLayers } from './css-vars.js';
import { checkThemeStatic } from './rules/theme-static.js';
import type { DriftwardenConfig, Report } from './types.js';

/** Runs every rule. Today that is one; this is where the next ones plug in. */
export function check(config: DriftwardenConfig): Report {
  const layers = loadThemeLayers(config.css, config.themes);
  return checkThemeStatic(layers, config);
}

/** Loads a JSON config, resolving its CSS paths relative to the config file. */
export function loadConfig(path: string): DriftwardenConfig {
  const absolute = resolve(path);
  const raw = JSON.parse(readFileSync(absolute, 'utf8')) as DriftwardenConfig;
  if (!Array.isArray(raw.css) || raw.css.length === 0) {
    throw new Error(`${path}: "css" must list at least one file.`);
  }
  if (!Array.isArray(raw.themes) || raw.themes.length < 2) {
    throw new Error(`${path}: "themes" needs a base theme and at least one override.`);
  }
  for (const entry of raw.allow ?? []) {
    if (!entry.reason?.trim()) throw new Error(`${path}: allow entry ${entry.name} has no reason.`);
  }
  return { ...raw, css: raw.css.map((file) => resolve(dirname(absolute), file)) };
}

/** Share of checked colour aliases that follow the theme, 0–100. */
export function healthScore(report: Report): number {
  const { checked, themeAware, allowed } = report.stats;
  if (checked === 0) return 100;
  return Math.round(((themeAware + allowed) / checked) * 100);
}
