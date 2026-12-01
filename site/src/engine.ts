// The same rules the command line runs, over text instead of files.
import { loadThemeLayers } from '../../packages/core/src/css-vars.js';
import { checkStyles } from '../../packages/core/src/rules/styles.js';
import { checkThemeCollapse } from '../../packages/core/src/rules/theme-collapse.js';
import { checkThemeStatic } from '../../packages/core/src/rules/theme-static.js';
import { readStyleText } from '../../packages/core/src/styles.js';
import type { Finding, OffplumbConfig } from '../../packages/core/src/types.js';

/** PitchforkUI's own stylesheet, which the page doesn't show or check. */
export const SYSTEM = '/pitchfork.css';
export const THEME = '/theme.css';
export const COMPONENT = '/meter.css';

const config: OffplumbConfig = {
  css: [SYSTEM, THEME],
  themes: [
    { name: 'light', selector: ':root' },
    { name: 'dark', selector: "[data-theme='dark']" },
  ],
  // Only what the visitor can edit.
  include: ['--pf-badge-neutral-*', '--pf-mix-base', '--pf-meter-*'],
  root: '/',
};

export interface Result {
  findings: Finding[];
  /** CSS that couldn't be read, which while typing is most of the time. */
  problem?: string;
}

/** Checks the two files a visitor can edit, over the design system they build on. */
export function run(system: string, theme: string, component: string): Result {
  const text = new Map([
    [SYSTEM, system],
    [THEME, theme],
  ]);
  const view = {
    exists: (path: string) => text.has(path),
    read: (path: string) => text.get(path)!,
    list: (path: string) => [path],
  };
  try {
    const layers = loadThemeLayers(config.css!, config.themes, view);
    const styles = readStyleText(COMPONENT, component);
    const [unread] = styles.unreadable;
    if (unread) return { findings: [], problem: `meter.css, line ${unread.line}: ${unread.reason}` };
    const order = { error: 0, warning: 1 };
    const findings = [
      ...checkThemeStatic(layers, config).findings,
      ...checkThemeCollapse(layers, config),
      ...checkStyles(styles, layers, config).findings,
    ].sort((a, b) => order[a.severity] - order[b.severity]);
    return { findings };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return { findings: [], problem: reason.replace(/^.*?:(\d+):\d+: /, 'theme.css, line $1: ') };
  }
}
