// The same rules the command line runs, over text instead of files.
import { loadThemeLayers } from '../../packages/core/src/css-vars.js';
import { checkStyles } from '../../packages/core/src/rules/styles.js';
import { readStyleText } from '../../packages/core/src/styles.js';
import type { Finding, OffplumbConfig } from '../../packages/core/src/types.js';
import { THEME_CSS } from './samples.js';

/** PitchforkUI's own stylesheet, which the page doesn't show or check. */
const SYSTEM = '/pitchfork.css';
const THEME = '/theme.css';
const COMPONENT = '/screen.css';

const config: OffplumbConfig = {
  css: [SYSTEM, THEME],
  themes: [
    { name: 'light', selector: ':root' },
    { name: 'dark', selector: "[data-theme='dark']" },
  ],
  root: '/',
};

export interface Result {
  findings: Finding[];
  /** CSS that couldn't be read, which while typing is most of the time. */
  problem?: string;
}

/** Checks the file a visitor can edit against the design system it builds on. */
export function run(system: string, component: string): Result {
  const text = new Map([
    [SYSTEM, system],
    [THEME, THEME_CSS],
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
    if (unread) return { findings: [], problem: `screen.css, line ${unread.line}: ${unread.reason}` };
    const order = { error: 0, warning: 1 };
    const { findings } = checkStyles(styles, layers, config);
    findings.sort((a, b) => order[a.severity] - order[b.severity] || a.line - b.line);
    return { findings };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return { findings: [], problem: reason.replace(/^.*?:(\d+):\d+: /, 'theme.css, line $1: ') };
  }
}
