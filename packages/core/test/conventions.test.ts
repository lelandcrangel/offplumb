// How design systems other than the one these rules grew up on are written. Each case is from a
// real one: Primer, Web Awesome, Radix Themes or Salt.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { check, isThemeableColor } from '../src/index.js';
import type { OffplumbConfig } from '../src/index.js';

/** Findings for some files, as `rule name-or-value`. */
function found(files: Record<string, string>, extra: Partial<OffplumbConfig> = {}) {
  const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), text);
  }
  const report = check({
    css: [join(root, 'tokens.css')],
    styles: Object.keys(files).some((name) => name.startsWith('src/')) ? [join(root, 'src')] : [],
    root,
    themes: [
      { name: 'light', selector: ':root' },
      { name: 'dark', selector: '.dark' },
    ],
    ...extra,
  });
  return report.findings.map(({ rule, property, value }) => `${rule} ${rule.startsWith('theme') ? property : value}`);
}

const TOKENS = `
  :root { --gray-50: #fafafa; --gray-100: #f1f5f9; --gray-800: #1e293b; --surface: var(--gray-100); }
  .dark { --surface: var(--gray-800); }`;

describe('themes', () => {
  it('can be declared under more than one selector', () => {
    const tokens = `
      :root { --gray-100: #f1f5f9; --gray-800: #1e293b; }
      [data-mode="light"] { --surface: var(--gray-100); --badge: var(--gray-100); }
      [data-mode="dark"], .dark { --surface: var(--gray-800); }`;
    const themes = [
      { name: 'light', selector: [':root', "[data-mode='light']"] },
      { name: 'dark', selector: ["[data-mode='dark']"] },
    ];
    expect(found({ 'tokens.css': tokens }, { themes })).toEqual(['theme-static-color --badge']);
  });

  it('do not set a token again in a rule they share', () => {
    const tokens = `
      :root { --gray-100: #f1f5f9; --gray-800: #1e293b; --surface: var(--gray-100); --text: var(--gray-800); }
      .dark { --surface: var(--gray-800); --text: var(--gray-100); }
      :root, .dark { --a: var(--gray-100); --b: var(--gray-100); --c: var(--gray-100); }
      :root { --focus: var(--gray-800); } .dark { --focus: var(--gray-800); }`;
    const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
    writeFileSync(join(root, 'tokens.css'), tokens);
    const themes = [
      { name: 'light', selector: ':root' },
      { name: 'dark', selector: '.dark' },
    ];
    const { findings } = check({ css: [join(root, 'tokens.css')], themes });
    // The shared rule doesn't make dark a copy of light, so setting --focus again is a decision.
    expect(findings.map(({ property, severity }) => `${property} ${severity}`)).toEqual([
      '--a error',
      '--b error',
      '--c error',
      '--focus warning',
    ]);
  });
});

describe('a palette', () => {
  it('is the same in every theme', () => {
    const tokens = `${TOKENS}
      :root {
        --blue-rgb: 0, 120, 207; --blue-40a: rgba(var(--blue-rgb), 0.4);
        --brand-50: var(--gray-50); --brand-100: var(--gray-100); --brand-800: var(--gray-800);
        --brand: var(--brand-100); --brand-on: color-mix(in oklab, var(--brand-800), white);
        --accent-50: #ffffff; --accent-100: #eeeeee; --accent-800: #111111; --accent: var(--brand);
      }`;
    expect(found({ 'tokens.css': tokens })).toEqual([]);
  });

  it('does not excuse a token that uses one', () => {
    const tokens = `${TOKENS} :root { --badge-bg: var(--gray-100); --brand-text: var(--gray-800); }`;
    expect(found({ 'tokens.css': tokens })).toEqual(['theme-static-color --badge-bg', 'theme-static-color --brand-text']);
  });
});

describe('colors', () => {
  it('that cannot be seen are not colors', () => {
    for (const clear of ['rgb(0 0 0 / 0)', 'rgba(255, 255, 255, 0)', '#0000', '#ffffff00', 'rgb(118 118 118 / 0%)']) {
      expect(isThemeableColor(clear)).toBe(false);
    }
    for (const seen of ['rgb(0 0 0 / 1%)', 'rgba(0, 0, 0, 0.5)', '#0001', '#000', 'rgb(0, 0, 0)']) {
      expect(isThemeableColor(seen)).toBe(true);
    }
  });

  it('in light-dark() are one for each theme', () => {
    const css = '.a { color: light-dark(var(--gray-800), var(--gray-100)); background: light-dark(#fff, #000) }';
    expect(found({ 'tokens.css': TOKENS, 'src/a.css': css })).toEqual([]);
  });

  it('a theme sets again were chosen for it', () => {
    const tokens = `${TOKENS} :root { --on-emphasis: #ffffff; } .dark { --on-emphasis: #ffffff; }`;
    expect(found({ 'tokens.css': tokens, 'src/a.css': '.a { color: var(--on-emphasis) }' })).toEqual([]);
  });

  it('that shade what is under them work in any theme, but only there', () => {
    const tokens = `${TOKENS} :root { --black-a3: rgba(0, 0, 0, 0.1); --white-a3: #ffffff1a; }`;
    const css = `.a { box-shadow: 0 1px 2px var(--black-a3); --card-shadow: 0 0 1px var(--white-a3); }
      .b { background: linear-gradient(var(--black-a3), transparent); }
      .c { color: var(--black-a3); }`;
    expect(found({ 'tokens.css': tokens, 'src/a.css': css })).toEqual(['primitive-color var(--black-a3)']);
  });
});

describe('scales', () => {
  it('can have a prefix on every token', () => {
    const tokens = `:root { --wa-space-scale: 1; --wa-space-xs: calc(var(--wa-space-scale) * 0.5rem); --wa-border-radius-s: 4px; --wa-text: #111111; }
      .dark { --wa-text: #eeeeee; }`;
    const css = '.a { padding: 8px; margin: var(--wa-border-radius-s); gap: var(--wa-space-xs) }';
    expect(found({ 'tokens.css': tokens, 'src/a.css': css })).toEqual([
      'off-scale 8px',
      'wrong-scale var(--wa-border-radius-s)',
    ]);
  });

  it('can be in camel case', () => {
    const tokens = ':root { --borderRadius-medium: 6px; --zIndex-sticky: 100; --text: #111111 } .dark { --text: #eeeeee }';
    const css = '.a { border-radius: 6px; z-index: 100 } .b { z-index: 2 }';
    expect(found({ 'tokens.css': tokens, 'src/a.css': css })).toEqual(['off-scale 6px', 'off-scale 100']);
  });

  it('do not reach into what a token is worked out from', () => {
    const tokens = `:root { --space-2: 8px; --line-height-normal: 1.5; --text: #111111;
      --control-height: calc(1em * var(--line-height-normal)); } .dark { --text: #eeeeee }`;
    expect(found({ 'tokens.css': tokens, 'src/a.css': '.a { padding: var(--control-height) }' })).toEqual([]);
  });
});

describe('pairs and parts', () => {
  it('go by fill and on, and by camel case', () => {
    const tokens = `${TOKENS}
      :root { --brand-fill-loud: var(--gray-800); --brand-on-loud: var(--gray-50);
        --tip-bgColor-rest: var(--gray-800); --tip-fgColor-rest: var(--gray-50);
        --meter-bgColor: var(--gray-50); --meter-track-bgColor: var(--gray-100); }
      .dark { --meter-bgColor: var(--gray-800); --meter-track-bgColor: var(--gray-800); }`;
    const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
    writeFileSync(join(root, 'tokens.css'), tokens);
    const { findings } = check({
      css: [join(root, 'tokens.css')],
      themes: [
        { name: 'light', selector: ':root' },
        { name: 'dark', selector: '.dark' },
      ],
    });
    expect(Object.fromEntries(findings.map(({ property, rule, severity }) => [property, `${rule} ${severity}`]))).toEqual({
      '--brand-fill-loud': 'theme-static-color warning',
      '--brand-on-loud': 'theme-static-color warning',
      '--tip-bgColor-rest': 'theme-static-color warning',
      '--tip-fgColor-rest': 'theme-static-color warning',
      '--meter-track-bgColor': 'theme-collapse error',
    });
  });
});

describe('a token nobody declared', () => {
  it('may have a name a script finishes, or that a component documents', () => {
    const script = [
      '/** @cssproperty [--timing=ease] - How it moves. */',
      "style[`--avatarSize-${key}`] = size; style['--gap-' + side] = 0;",
      'css`.a { width: var(--avatarSize-wide); margin: var(--gap-left); transition-timing-function: var(--timing); height: var(--nope) }`',
    ].join('\n');
    expect(found({ 'tokens.css': TOKENS, 'src/a.ts': script })).toEqual(['unknown-token var(--nope)']);
  });

  it('does not matter as the fallback of one that is there', () => {
    const css = '.a { color: var(--surface, var(--old-surface)) } .b { color: var(--mine, var(--old-surface)) }';
    expect(found({ 'tokens.css': TOKENS, 'src/a.css': css })).toEqual(['unknown-token var(--old-surface)']);
  });

  it('is not looked for in stories, whatever they are called', () => {
    const css = '.a { color: var(--nope) }';
    expect(found({ 'tokens.css': TOKENS, 'src/A.features.stories.module.css': css })).toEqual([]);
  });
});
