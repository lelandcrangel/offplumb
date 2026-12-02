// The same rules the command line runs, over text instead of files.
import { loadThemeLayers } from '../../packages/core/src/css-vars.js';
import { checkThemeContrast } from '../../packages/core/src/rules/contrast.js';
import { checkInvalidColors } from '../../packages/core/src/rules/invalid-color.js';
import { checkStyles } from '../../packages/core/src/rules/styles.js';
import { readStyleText } from '../../packages/core/src/styles.js';
import type { Finding, OffplumbConfig } from '../../packages/core/src/types.js';
import { THEME_CSS } from './samples.js';

/** The design system's stylesheet, which the page doesn't show or check. */
const SYSTEM = '/system.css';
const THEME = '/theme.css';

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

/** Checks the file a visitor can edit against the design system it builds on, and what the page sets in it. */
export function run(system: string, component: string, name = 'screen.css', theme = THEME_CSS): Result {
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
    const styles = readStyleText(`/${name}`, component);
    const [unread] = styles.unreadable;
    if (unread) return { findings: [], problem: `${name}, line ${unread.line}: ${unread.reason}` };
    const order = { error: 0, warning: 1 };
    // As the command says it without --strict.
    const own = checkStyles(styles, layers, config).findings;
    // Text that can't be read, where a rule about one of its colors hasn't said so, as the command does.
    const said = own.filter(({ message }) => message.includes('its contrast in'));
    const contrast = checkThemeContrast(styles, layers, config).filter(
      ({ pairedWith }) => !said.some((one) => pairedWith.includes(one.value ?? '') && pairedWith.some((other) => one.message.includes(` ${other},`))),
    );
    const findings = [...own, ...contrast, ...checkInvalidColors(styles, layers, config)].filter(({ maybe }) => !maybe);
    findings.sort((a, b) => order[a.severity] - order[b.severity] || a.line - b.line);
    return { findings };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return { findings: [], problem: reason.replace(/^.*?:(\d+):\d+: /, 'theme.css, line $1: ') };
  }
}
