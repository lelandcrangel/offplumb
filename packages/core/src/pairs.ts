import { kebab, matches } from './match.js';
import type { PairConfig } from './types.js';

/** Foregrounds and the backgrounds they sit on, readable from either side. */
export interface Pairs {
  backgroundsOf(foreground: string): string[];
  foregroundsOn(background: string): string[];
}

const FOREGROUND = 'text-color|text|foreground-color|foreground|fg-color|fg|label|icon|on|(?<!(?:background|bg|border|outline|shadow|ring|text|foreground|fg|icon|label|surface|fill|link)-)color';
const BACKGROUND = 'background-color|bg-color|background|bg|surface|fill';
const STATE = 'rest|hover|active|pressed|focus|selected|disabled|loud|normal|quiet';

const ROLE = new RegExp(`^(--(?:.+-)?)(?:(${FOREGROUND})|(${BACKGROUND}))(?:-(${STATE}))?$`);

interface Named {
  name: string;
  state: string;
}

/**
 * Works out which foreground sits on which background.
 *
 * By name, when the rest of the name is the same: `--pf-tooltip-text` sits on
 * `--pf-tooltip-bg`. A state (`--pf-button-bg-hover`) pairs with the same state
 * on the other side, or with the plain one if that state has none. Anything looser
 * is guessing, so the config's `pairs` says it instead, and replaces the names'
 * answer for the foregrounds it matches.
 */
export function findPairs(names: Iterable<string>, configured: PairConfig[] = []): Pairs {
  const all = [...names];
  const backgroundsOf = new Map<string, Set<string>>();
  const foregroundsOn = new Map<string, Set<string>>();
  const add = (foreground: string, background: string) => {
    if (foreground === background) return;
    if (!backgroundsOf.has(foreground)) backgroundsOf.set(foreground, new Set());
    if (!foregroundsOn.has(background)) foregroundsOn.set(background, new Set());
    backgroundsOf.get(foreground)!.add(background);
    foregroundsOn.get(background)!.add(foreground);
  };

  const declared = new Set(all);
  const backgrounds = new Set(configured.map((pair) => pair.background));
  const explicit = new Set<string>();
  for (const pair of configured) {
    if (!declared.has(pair.background)) continue;
    for (const name of all) {
      // A pattern such as `--pf-code-*` covers the background itself; it isn't text on anything.
      if (backgrounds.has(name) || !matches(name, pair.foreground)) continue;
      explicit.add(name);
      add(name, pair.background);
    }
  }

  const stems = new Map<string, { foregrounds: Named[]; backgrounds: Named[] }>();
  for (const name of all) {
    const role = kebab(name).match(ROLE);
    if (!role) continue;
    const [, stem, foreground, , written = ''] = role;
    const state = written === 'rest' ? '' : written;
    if (!stems.has(stem!)) stems.set(stem!, { foregrounds: [], backgrounds: [] });
    const group = stems.get(stem!)!;
    (foreground ? group.foregrounds : group.backgrounds).push({ name, state });
  }

  /** The entries a given state meets: the same state, or the plain ones. */
  const meeting = (entries: Named[], state: string) => {
    const same = entries.filter((entry) => entry.state === state);
    return same.length ? same : entries.filter((entry) => entry.state === '');
  };
  for (const group of stems.values()) {
    for (const foreground of group.foregrounds) {
      if (explicit.has(foreground.name)) continue;
      for (const background of meeting(group.backgrounds, foreground.state)) {
        add(foreground.name, background.name);
      }
    }
    for (const background of group.backgrounds) {
      for (const foreground of meeting(group.foregrounds, background.state)) {
        if (!explicit.has(foreground.name)) add(foreground.name, background.name);
      }
    }
  }

  // `--twitter-fg` is what goes on `--twitter`, when that has no background of its own.
  for (const name of all) {
    const stem = name.match(/^(--.+)-(?:fg|foreground|on|contrast|content)$/)?.[1];
    if (stem && declared.has(stem) && !explicit.has(name) && !backgroundsOf.has(name)) add(name, stem);
  }

  return {
    backgroundsOf: (foreground) => [...(backgroundsOf.get(foreground) ?? [])],
    foregroundsOn: (background) => [...(foregroundsOn.get(background) ?? [])],
  };
}
