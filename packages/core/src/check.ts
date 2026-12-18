import { dirname, resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { coveredBy, invisibleTo, onlyChanged, readDiff, type Before } from './diff.js';
import { disk, type FileView } from './files.js';
import { declaredIn, loadThemeLayers, normalize, ROOT, selectorsOf, withImports, type ThemeLayers } from './css-vars.js';
import { checkStyles } from './rules/styles.js';
import { checkThemeContrast } from './rules/contrast.js';
import { checkInvalidColors } from './rules/invalid-color.js';
import { checkThemeCollapse } from './rules/theme-collapse.js';
import { checkStaleTwins } from './rules/stale-twin.js';
import { checkThemeStatic } from './rules/theme-static.js';
import { readStyles, readStyleText, type StyleDeclaration, type Styles } from './styles.js';
import { loadTokenLayers } from './tokens.js';
import { setByPackages } from './packages.js';
import { forgetUsage, unusedKey, unusedStyles, type Unused } from './unused.js';
import { outsideRoutes, unreached } from './reach.js';
import { unrendered } from './render.js';
import { hasLightDark, isDark, pickScheme } from './scheme.js';
import type { Finding, OffplumbConfig, Report, ThemeConfig } from './types.js';

export interface CheckOptions {
  /** Report only what changed since this commit or branch. */
  diff?: string;
  /** Report what is more often meant than not, too. A diff always does. */
  strict?: boolean;
}

/** Runs every rule the config gives something to check. */
export function check(config: OffplumbConfig, options: CheckOptions = {}): Report {
  forgetUsage();
  const layers = loadLayers(config);
  const report = runRules(config, layers);
  if (options.diff === undefined) return options.strict ? report : withoutMaybes(report);

  const diff = readDiff(config.root ?? process.cwd(), options.diff);
  let before: Before | undefined;
  let baseUnreadable: string | undefined;
  try {
    const old = loadLayers(config, diff.view());
    // Today's styles, so a difference can only come from the tokens.
    const removed = diff.removedFrom(config.styles ?? []);
    before = { layers: old, findings: runRules(config, old, { view: diff.view(), removed }).findings, removed };
  } catch (error) {
    baseUnreadable = error instanceof Error ? error.message : String(error);
  }
  const changed = onlyChanged(report, diff, layers, before);
  const sources = [
    ...cssOf(config),
    ...(config.tokens ?? []),
    ...config.themes.flatMap((theme) => theme.tokens ?? []),
    ...(config.styles ?? []),
  ];
  changed.diff!.untracked = invisibleTo(diff, sources);
  changed.diff!.files = coveredBy(diff, sources);
  if (baseUnreadable) changed.diff!.baseUnreadable = baseUnreadable;
  return changed;
}

function themeRules(layers: ThemeLayers, config: OffplumbConfig) {
  const { findings, stats } = checkThemeStatic(layers, config);
  return { findings: [...findings, ...checkThemeCollapse(layers, config)], stats };
}

/** The report without what is more often meant than not. */
function withoutMaybes(report: Report): Report {
  const findings = report.findings.filter(({ maybe }) => !maybe);
  const maybes = report.findings.length - findings.length;
  const { styles } = report.stats;
  return { ...report, findings, maybes, stats: { ...report.stats, styles: { ...styles, warnings: Math.max(0, styles.warnings - maybes) } } };
}

/** With a diff, checks as if it hadn't happened to the tokens. */
function runRules(config: OffplumbConfig, layers: ThemeLayers, before?: { view: FileView; removed: Set<string> }): Report {
  const themes =
    config.themes.length > 1
      ? themeRules(layers, config)
      : { findings: [], stats: { checked: 0, themeAware: 0, consistent: 0, restated: 0, allowed: 0 } };
  const twins = checkStaleTwins(layers, config, tokenRules(config));
  themes.findings.push(...twins);
  if (!config.styles?.length) {
    const stats = { checked: 0, errors: 0, warnings: 0, allowed: 0 };
    return { findings: themes.findings, stats: { ...themes.stats, styles: stats }, unreadable: [] };
  }
  const styles = projectStyles(config, before);
  styles.declarations = withoutTokens(styles.declarations, config);
  const result = checkStyles(styles, layers, config);
  const more = [...contrastOf(styles, layers, config, result.findings), ...checkInvalidColors(styles, layers, config)];
  const findings = [...result.findings, ...more];
  const stats = withMore(result.stats, more);
  setAside(findings, unusedStyles(styles.declarations, config.root ?? process.cwd(), cssOf(config)), stats);
  const files = findings.map(({ file }) => file);
  // Where more than one applies, the more particular why wins: an email or a route outside the system over code nothing renders.
  setAsideUnreached(findings, new Map([...unrendered(files), ...outsideRoutes(files, cssOf(config)), ...unreached(files)]), stats);
  return {
    findings: [...themes.findings, ...findings],
    stats: { ...themes.stats, styles: stats },
    unreadable: styles.unreadable,
  };
}

/**
 * Findings in a rule that can't apply anywhere are more often left alone than fixed: the rule is left over, and
 * deleting it is the fix. They're kept for a diff and `--strict`, as warnings that say so.
 */
function setAside(findings: Finding[], unused: Unused, stats: Report['stats']['styles']) {
  for (const finding of findings) {
    const why = unused.get(unusedKey(finding.file, finding.line));
    if (!why || finding.maybe) continue;
    if (finding.severity === 'error') {
      stats.errors--;
      stats.warnings++;
    }
    finding.severity = 'warning';
    finding.maybe = true;
    finding.message += ` ${why}: if it's left over, delete it instead.`;
  }
}

/**
 * Findings in an email, in a page that loads none of the system, or in code nothing renders, can't be fixed with a
 * token, so they're set aside too, with why: kept for a diff and `--strict`, as warnings.
 */
function setAsideUnreached(findings: Finding[], unreached: Map<string, string>, stats: Report['stats']['styles']) {
  for (const finding of findings) {
    const why = unreached.get(finding.file);
    if (!why || finding.maybe) continue;
    if (finding.severity === 'error') {
      stats.errors--;
      stats.warnings++;
    }
    finding.severity = 'warning';
    finding.maybe = true;
    finding.message += ` ${why}.`;
  }
}

/**
 * Leaves out the tokens themselves, which are where raw values belong. The rest of a
 * file that defines tokens is styles like any other, and so is a custom property in a
 * rule that styles something.
 */
function withoutTokens(declarations: StyleDeclaration[], config: OffplumbConfig): StyleDeclaration[] {
  const defining = withImports(cssOf(config));
  const themes = new Set(config.themes.flatMap(selectorsOf));
  const isToken = ({ property, file, selectors, onlyCustom }: StyleDeclaration) =>
    property.startsWith('--') &&
    defining.has(file) &&
    (onlyCustom || selectors.some((selector) => ROOT.test(selector) || themes.has(normalize(selector))));
  return declarations.filter((declaration) => !isToken(declaration));
}

/** Counts the declarations that these are about, too. */
function withMore(stats: Report['stats']['styles'], more: Finding[]): Report['stats']['styles'] {
  const errors = more.filter(({ severity }) => severity === 'error').length;
  return { ...stats, checked: stats.checked + more.length, errors: stats.errors + errors, warnings: stats.warnings + more.length - errors };
}

/** Text that can't be read in some theme, where no rule about one of its two colors has said so. */
function contrastOf(styles: Styles, layers: ThemeLayers, config: OffplumbConfig, found: Finding[]): Finding[] {
  const said = found.filter(({ message }) => message.includes('its contrast in'));
  return checkThemeContrast(styles, layers, config).filter(
    ({ file, pairedWith }) =>
      !said.some((one) => one.file === file && pairedWith.includes(one.value ?? '') && pairedWith.some((other) => one.message.includes(` ${other},`))),
  );
}

/** What the token files' rules set. */
const tokenRules = (config: OffplumbConfig) => readStyles(cssOf(config).filter((path) => path.endsWith('.css'))).declarations;

/** The component styles, and every custom property anything in the project declares. */
function projectStyles(config: OffplumbConfig, before?: { view: FileView; removed: Set<string> }): Styles {
  const paths = config.styles ?? [];
  const styles = readStyles(paths);
  const other = readStyles(config.reads ?? []);
  for (const name of other.declared) styles.declared.add(name);
  for (const prefix of other.prefixes) styles.prefixes.add(prefix);
  for (const prefix of other.readPrefixes) styles.readPrefixes.add(prefix);
  for (const name of other.optional) styles.optional.add(name);
  styles.scripts ||= other.scripts;
  styles.alongside = tokenRules(config);
  const css = [...cssOf(config), ...paths.filter((path) => path.endsWith('.css'))];
  for (const name of declaredIn(css, before?.view)) styles.declared.add(name);
  for (const name of before?.removed ?? []) styles.declared.add(name);
  styles.packaged = setByPackages(config.root ?? process.cwd(), unsetIn(styles), paths);
  return styles;
}

/** The custom properties the styles read that nothing in the project declares or sets. */
function unsetIn(styles: Styles): Set<string> {
  const unset = new Set<string>();
  for (const { value } of styles.declarations) {
    for (const [, name] of value.matchAll(/var\(\s*(--[\w-]+)/g)) {
      if (!styles.declared.has(name!) && ![...styles.prefixes].some((prefix) => name!.startsWith(prefix))) unset.add(name!);
    }
  }
  return unset;
}

/** Checks component code that may not be written to disk yet. */
export function checkCode(config: OffplumbConfig, file: string, code: string): Report {
  const layers = loadLayers(config);
  const path = resolve(config.root ?? process.cwd(), file);
  const styles = readStyleText(path, code);
  const project = projectStyles(config);
  for (const name of project.declared) styles.declared.add(name);
  for (const prefix of project.prefixes) styles.prefixes.add(prefix);
  for (const prefix of project.readPrefixes) styles.readPrefixes.add(prefix);
  for (const name of project.optional) styles.optional.add(name);
  styles.scripts = project.scripts;
  styles.packaged = project.packaged;
  styles.alongside = project.alongside;
  styles.declarations = withoutTokens(styles.declarations, config);
  const { findings: own, stats } = checkStyles(styles, layers, config, project);
  const more = [...contrastOf(styles, layers, config, own), ...checkInvalidColors({ ...styles, alongside: [] }, layers, config)];
  const findings = [...own, ...more];
  return {
    findings,
    stats: { checked: 0, themeAware: 0, consistent: 0, restated: 0, allowed: 0, styles: withMore(stats, more) },
    unreadable: styles.unreadable,
  };
}

/** The CSS that declares tokens, for every theme or for one. */
const cssOf = (config: OffplumbConfig) => [
  ...(config.css ?? []),
  ...config.themes.flatMap((theme) => theme.css ?? []),
];

/** Gives each theme its side of every `light-dark()`, as a browser would for its color scheme. */
function splitLightDark(layers: ThemeLayers, themes: ThemeConfig[]) {
  if (new Set(themes.map(isDark)).size < 2) return;
  const base = layers.get(themes[0]!.name)!;
  const written = [...base];
  for (const theme of themes) {
    const layer = layers.get(theme.name)!;
    for (const [name, declaration] of written) if (!layer.has(name) && hasLightDark(declaration.value)) layer.set(name, declaration);
  }
  for (const theme of themes) {
    const layer = layers.get(theme.name)!;
    for (const [name, declaration] of layer) {
      if (hasLightDark(declaration.value)) {
        layer.set(name, { ...declaration, value: pickScheme(declaration.value, isDark(theme)) });
      }
    }
  }
}

/** Every custom property, by theme, from the token files and then the CSS over them. */
export function loadLayers(config: OffplumbConfig, view: FileView = disk): ThemeLayers {
  const layers = config.tokens?.length || config.themes.some((theme) => theme.tokens?.length)
    ? loadTokenLayers(config.tokens ?? [], config.themes, config.tokenPrefix, view)
    : new Map(config.themes.map((theme) => [theme.name, new Map()]));
  const add = (found: ThemeLayers) => {
    for (const [theme, declarations] of found) {
      for (const [name, declaration] of declarations) layers.get(theme)!.set(name, declaration);
    }
  };
  add(loadThemeLayers(config.css ?? [], config.themes, view));
  for (const theme of config.themes) {
    if (theme.css?.length) add(loadThemeLayers(theme.css, [theme], view));
  }
  splitLightDark(layers, config.themes);
  // A theme nothing declares would make every alias look static, so it's a mistake in the config.
  for (const theme of config.themes) {
    if (layers.get(theme.name)!.size === 0) {
      throw new Error(
        `The "${theme.name}" theme declares nothing. Check its selector, media, css, valueAt or tokens in the config.`,
      );
    }
  }
  return layers;
}

/** Loads a JSON config, resolving its CSS paths relative to the config file. */
export function loadConfig(path: string): OffplumbConfig {
  const absolute = resolve(path);
  const raw = JSON.parse(readFileSync(absolute, 'utf8')) as OffplumbConfig;
  for (const key of ['css', 'tokens', 'styles', 'reads'] as const) {
    if (raw[key] !== undefined && !Array.isArray(raw[key])) {
      throw new Error(`${path}: "${key}" must be a list of files.`);
    }
  }
  if (!raw.css?.length && !raw.tokens?.length && !raw.themes?.some?.((theme) => theme.tokens?.length || theme.css?.length)) {
    throw new Error(`${path}: list at least one file under "css" or "tokens".`);
  }
  if (!Array.isArray(raw.themes) || raw.themes.length === 0) {
    throw new Error(`${path}: "themes" needs at least the base theme.`);
  }
  if (raw.themes.length < 2 && !raw.styles?.length) {
    throw new Error(`${path}: with one theme there is only "styles" to check, and it lists none.`);
  }
  for (const entry of raw.allow ?? []) {
    const what = entry.name ?? entry.value ?? entry.file ?? entry.rule;
    if (!what) throw new Error(`${path}: an allow entry needs a name, rule, file or value.`);
    if (!entry.reason?.trim()) throw new Error(`${path}: allow entry ${what} has no reason.`);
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
    styles: files(raw.styles),
    reads: files(raw.reads),
    root: dirname(absolute),
    themes: raw.themes.map((theme) => ({ ...theme, css: files(theme.css), tokens: files(theme.tokens) })),
  };
}

/** Share of checked aliases and declarations that aren't errors, 0–100. */
export function healthScore(report: Report): number {
  const { checked, themeAware, consistent, restated, allowed } = report.stats;
  const { styles } = report.stats;
  const total = checked + styles.checked;
  if (total === 0) return 100;
  const good = themeAware + consistent + restated + allowed + styles.checked - styles.errors;
  // Rounded down, so 100 means there are no errors.
  return Math.floor((good / total) * 100);
}
