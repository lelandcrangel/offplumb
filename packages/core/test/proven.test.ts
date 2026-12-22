// What makes a finding an error, a warning or nothing. Most cases are from
// the answer key in accuracy/, or from an app checked against its design system.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { check, loadThemeLayers } from '../src/index.js';
import type { OffplumbConfig } from '../src/index.js';

function found(files: Record<string, string>, extra: Partial<OffplumbConfig> = {}) {
  const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), text);
  }
  const { findings } = check({
    css: [join(root, 'tokens.css')],
    styles: [join(root, 'src')],
    root,
    themes: [
      { name: 'light', selector: ':root' },
      { name: 'dark', selector: "[data-theme='dark']" },
    ],
    ...extra,
  }, { strict: true });
  return findings.map(({ rule, severity, property, value }) => `${severity} ${rule} ${value ?? property}`);
}

const TOKENS = `
  :root { --gray-50: #fafafa; --gray-100: #f1f5f9; --gray-800: #1e293b; --white: #ffffff; --black: #000000; --blue-600: #1d4ed8;
    --surface: var(--gray-100); --text: var(--gray-800); --link-text: #1a4fd0;
    --space-2: 8px; --space-4: 16px; --line-height-tight: 1.2; --line-height-normal: 1.5; --font-size-md: 16px; --font-size-lg: 20px; }
  [data-theme='dark'] { --surface: var(--gray-800); --text: var(--gray-100); --link-text: #93b4ff; }`;

const inStyles = (css: string, extra?: Partial<OffplumbConfig>) => found({ 'tokens.css': TOKENS, 'src/a.css': css }, extra);

describe('a theme is found', () => {
  const layer = (css: string, selector: string) => {
    const path = join(mkdtempSync(join(tmpdir(), 'offplumb-')), 'a.css');
    writeFileSync(path, css);
    const themes = [{ name: 'light', selector: ':root' }, { name: 'dark', selector }];
    const layers = loadThemeLayers([path], themes);
    return [layers.get('light')!.get('--a')?.value, layers.get('dark')!.get('--a')?.value];
  };

  it.each(['[data-theme=dark]', '[data-theme="dark"]', ':root[data-theme=dark]', "html[data-theme='dark']", ":where([data-theme='dark'])"])(
    'when it is written %s',
    (selector) => {
      expect(layer(`:root { --a: 1 } ${selector} { --a: 2 }`, "[data-theme='dark']")).toEqual(['1', '2']);
    },
  );

  it('when it is in an @supports that browsers support', () => {
    expect(layer(':root { --a: 1 } @supports (color: oklch(0 0 0)) { :root { --a: 3 } .dark { --a: 2 } }', '.dark')).toEqual(['3', '2']);
    expect(layer(':root { --a: 1; @supports (color: oklch(0 0 0)) { --a: 3 } } .dark { --a: 2 }', '.dark')).toEqual(['3', '2']);
    expect(layer(':root { --a: 1 } @supports not (color: oklch(0 0 0)) { :root { --a: 3 } } .dark { --a: 2 }', '.dark')).toEqual(['1', '2']);
  });

  it('by the more specific of two rules', () => {
    expect(layer(':root:root { --a: 1 } :root { --a: 3 } .dark { --a: 2 }', '.dark')).toEqual(['1', '2']);
  });
});

describe('a color written by hand is an error', () => {
  // On fifteen apps it hadn't seen, the token named for white or black was right 1 time in 17 (accuracy/README.md).
  it.each(['white', 'black', '#fff', '#000'])('but a warning when it is %s, which a token has by chance', (color) => {
    expect(inStyles(`.a { color: ${color} }`)).toEqual([`warning raw-color ${color}`]);
    expect(inStyles(`.a { background: ${color} }`)).toEqual([`warning raw-color ${color}`]);
  });

  it('unless white goes wrong in a theme', () => {
    expect(inStyles('.a { background: white; color: var(--text) }')).toEqual(['error raw-color white']);
  });

  // On ten apps it hadn't seen, readers judged 5 of 47 of these worth fixing (accuracy/README.md).
  it.each(['#2563eb', 'rgb(37 99 235)'])('but a warning when it is %s, which no token has', (color) => {
    expect(inStyles(`.a { color: ${color} }`)).toEqual([`warning raw-color ${color}`]);
    expect(inStyles(`.a { background: ${color} }`)).toEqual([`warning raw-color ${color}`]);
  });

  it("unless it's text that would be lost on a dark page", () => {
    expect(inStyles('.a { color: rebeccapurple }')).toEqual(['error raw-color rebeccapurple']);
    expect(inStyles('.a { background: rebeccapurple }')).toEqual(['warning raw-color rebeccapurple']);
  });

  it('when its pair moves away from it', () => {
    expect(inStyles('.a { background: #f8fafc; color: var(--text) }')).toEqual(['error raw-color #f8fafc']);
    expect(inStyles('.a { background: var(--white); color: var(--text) }')).toEqual(['error primitive-color var(--white)']);
    expect(inStyles('.a { color: #111111; background: var(--surface) }')).toEqual(['error raw-color #111111']);
  });

  it('when it is a copy of a token for the same use', () => {
    expect(inStyles('.a { color: #1a4fd0 }')).toEqual(['error raw-color #1a4fd0']);
    expect(inStyles('.a { background: #f1f5f9 }')).toEqual(['error raw-color #f1f5f9']);
  });

  it('but a warning when a rule of the theme\'s own sets it, however that is written', () => {
    const light = '.a { background: #f8fafc; color: var(--text) }';
    for (const own of [':root[data-theme="dark"] .a', '[data-theme=dark] .a', '.dark .a', 'html[data-theme="dark"] .a']) {
      expect(inStyles(`${light} ${own} { background: #111111 }`), own).toEqual(['warning raw-color #f8fafc', 'warning raw-color #111111']);
    }
    expect(inStyles('.a { --tip: #dddddd } [data-theme="dark"] .b { --tip: #222222 }')).toEqual([]);
    expect(inStyles('.a { border: 1px solid #eeeeee } :global([data-theme="dark"]) .a { border-color: #333333 }')).toEqual(['warning raw-color #eeeeee', 'warning raw-color #333333']);
    expect(inStyles('@media print { .a { background: #fafafa; color: #111111 } }')).toEqual([]);
  });

  it('and a warning where no token has it', () => {
    expect(inStyles('.a { background: #e6f1fe }')).toEqual(['warning raw-color #e6f1fe']);
    expect(inStyles('.a { background: var(--gray-100) }')).toEqual(['warning primitive-color var(--gray-100)']);
  });

  // Medplum's borders, judged bugs on unseen apps.
  it('unless it is a pale gray line, which stays bright when the page turns dark', () => {
    expect(inStyles('.a { border-color: var(--gray-100) }')).toEqual(['error primitive-color var(--gray-100)']);
    expect(inStyles('.a { border-bottom: 1px solid #e3e6ea }')).toEqual(['error raw-color #e3e6ea']);
    // White is more often on something of its own, and a dark gray shows on both.
    expect(inStyles('.a { border-color: white }')).toEqual(['warning raw-color white']);
    expect(inStyles('.a { border-color: #444a50 }')).toEqual(['warning raw-color #444a50']);
  });
});

describe('a color that stands for something', () => {
  it('is left out of a whole project, and counted', () => {
    const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
    writeFileSync(join(root, 'tokens.css'), TOKENS);
    writeFileSync(join(root, 'a.css'), '.chart { background: #e6f1fe } .b { color: #1a4fd0 } .c { gap: 8px }');
    const themes = [
      { name: 'light', selector: ':root' },
      { name: 'dark', selector: "[data-theme='dark']" },
    ];
    const config = { css: [join(root, 'tokens.css')], styles: [join(root, 'a.css')], themes };
    const report = check(config);
    expect(report.findings.map(({ value }) => value)).toEqual(['#1a4fd0', '8px']);
    expect(report.maybes).toBe(1);
    expect(report.stats.styles).toMatchObject({ errors: 2, warnings: 0 });
    expect(check(config, { strict: true }).findings).toHaveLength(3);
  });
});

describe('a color says nothing', () => {
  it.each([
    ['a palette of its own', '.a { --tip-red: #331111; --tip-tone-10: #eee; --tip-tone-20: #ddd; --tip-tone-30: #222 }'],
    ['none or whatever is around it', '.a { background: transparent; color: currentColor; border-color: inherit }'],
    ['for paper', '@media print { .a { color: #000; background: #fff } }'],
    ['mixed into another', '.a { background: color-mix(in oklab, var(--black) 10%, var(--surface)) }'],
    ['at some opacity', '.a { background: var(--black); opacity: 0.1 }'],
  ])('when it is %s', (_, css) => expect(inStyles(css)).toEqual([]));

  it('where there are no colors to use', () => {
    expect(found({ 'tokens.css': ':root { --space-2: 8px } [data-theme="dark"] { --space-2: 9px }', 'src/a.css': '.a { color: #222222 }' })).toEqual([]);
  });
});

describe('a color is a warning', () => {
  it.each([
    ['a tint', '.a { background: rgb(0 0 0 / 10%) }'],
    ['in a gradient', '.a { background: linear-gradient(#123456, #123456) }'],
    ['in a shadow, with no shadow tokens', '.a { box-shadow: 0 1px 2px #123456 }'],
    ["a component's own variable", '.a { --fill: #123456 }'],
    ["a chart's", '.chart { fill: #eeeeee }'],
    ['a class for a color', '.text-gray-dark { color: #222222 }'],
  ])('when it is %s', (_, css) => expect(inStyles(css).map((each) => each.split(' ', 2).join(' '))).toEqual(['warning raw-color']));
});

describe('an alias', () => {
  const alias = (css: string) => found({ 'tokens.css': `${TOKENS} :root { ${css} }`, 'src/a.css': '' });

  it('is an error as a light surface, as dark text, or where it cannot be read', () => {
    expect(alias('--chip-bg: var(--gray-100)')).toEqual(['error theme-static-color --chip-bg']);
    expect(alias('--chip-text: var(--gray-800)')).toEqual(['error theme-static-color --chip-text']);
    expect(alias('--bar-bg: var(--link-text); --bar-text: var(--white)')).toEqual(['error theme-static-color --bar-text']);
  });

  it('says nothing about a tint, what stands for something, or text on a fill', () => {
    expect(
      alias('--x-a: #1da1f2; --x-a-fg: var(--gray-50); --modal-overlay: var(--black); --badge-color: var(--white); --dim: rgb(0 0 0 / 0.4); --dim-2: var(--dim); --app-logo: var(--gray-800)'),
    ).toEqual([]);
  });
});

describe('a size', () => {
  const tokens = (count: number) => '.t { gap: var(--space-2) }'.repeat(count);

  it('is a slip where most are tokens, and one decision where most are not', () => {
    const said = (css: string) => {
      const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
      writeFileSync(join(root, 'tokens.css'), TOKENS);
      writeFileSync(join(root, 'a.css'), css);
      const themes = [{ name: 'light', selector: ':root' }];
      const { findings } = check({ css: [join(root, 'tokens.css')], styles: [join(root, 'a.css')], themes });
      return findings.map(({ severity, message, cause }) => [severity, message.includes('one decision'), cause]);
    };
    expect(said(`${tokens(12)} .a { gap: 8px }`)).toEqual([['error', false, 'off-scale 8px']]);
    expect(said('.a { gap: 8px }'.repeat(12) + tokens(2))[0]).toEqual(['error', true, 'off-scale space']);
  });

  // From Daily Place and PondPilot, which write every spacing and radius by the pixel (accuracy/README.md).
  it("is a warning where the project writes many of the scale's values and none of its tokens", () => {
    const severities = (css: string) => [...new Set(inStyles(css).map((line) => line.split(' ')[0]))];
    expect(severities('.a { gap: 8px }'.repeat(12))).toEqual(['warning']);
    // Too few to say it's the project's way.
    expect(severities('.a { gap: 8px }'.repeat(9))).toEqual(['error']);
    // One token is enough to show the scale is used.
    expect(severities('.a { gap: 8px }'.repeat(12) + tokens(1))).toEqual(['error']);
  });

  it('is an error with a token of that size, and a warning with none', () => {
    expect(inStyles('.t { gap: var(--space-2) } .a { gap: 8px }')).toEqual(['error off-scale 8px']);
    expect(inStyles('.t { gap: var(--space-2) } .a { gap: 11px }')).toEqual(['warning off-scale 11px']);
  });

  it('says nothing about a nudge, or one a linter was told to leave', () => {
    expect(inStyles('.a { margin: -8px }')).toEqual([]);
    expect(inStyles('.a {\n/* stylelint-disable-next-line x -- a\n reason */\ngap: 8px;\ngap: 16px }')).toEqual(['error off-scale 16px']);
    expect(inStyles('/* stylelint-disable x */ .a { gap: 8px }\n/* stylelint-enable */\n.b { gap: 8px }')).toEqual(['error off-scale 8px']);
  });

  it('goes by what its own file does, by the size of a rem, and not at all in a font\'s description', () => {
    const others = '.t { gap: var(--space-2) }'.repeat(20);
    const file = '.a { gap: 8px; padding: 9px } .b { margin: 11px } .c { gap: 16px } .d { color: var(--text) }';
    expect(new Set(found({ 'tokens.css': TOKENS, 'src/a.css': others, 'src/b.css': file }))).toEqual(
      new Set(['error off-scale 8px', 'warning off-scale 9px', 'warning off-scale 11px', 'error off-scale 16px']),
    );
    expect(inStyles('html { font-size: 16px } :root { font-size: 16px }')).toEqual([]);
    expect(inStyles('html { font-size: 10px } .a { gap: 0.8rem } .b { gap: 0.5rem } .c { color: var(--text) }')).toEqual(['error off-scale 0.8rem', 'warning off-scale 0.5rem']);
    expect(inStyles('@font-face { font-weight: 400; line-height: 1.5 }')).toEqual([]);
  });

  it('can be worked out', () => {
    const tokens = TOKENS.replace('--space-2: 8px', '--scale: 1; --space-2: calc(0.5rem * var(--scale))');
    expect(found({ 'tokens.css': tokens, 'src/a.css': '.a { gap: 8px }' })).toEqual(['error off-scale 8px']);
  });

  it('is nearly a token when it is a hair off one', () => {
    expect(inStyles('.a { gap: 8.1px }')).toEqual(['warning off-scale 8.1px']);
  });

  it('is of the wrong scale only for sure when the right one has it', () => {
    expect(inStyles('.a { padding: var(--font-size-md) }')).toEqual(['error wrong-scale var(--font-size-md)']);
    expect(inStyles('.a { padding: var(--font-size-lg) }')).toEqual(['warning wrong-scale var(--font-size-lg)']);
  });
});

describe('a name nothing declares', () => {
  const script = { 'src/a.ts': 'export {}' };

  it('is an error when it is close to one that is there, or has a system\'s prefix and the scripts were read', () => {
    expect(inStyles('.a { color: var(--link-txt) }')).toEqual(['error unknown-token var(--link-txt)']);
    expect(inStyles('.a { top: var(--space-of-the-whole-thing) }')).toEqual(['warning unknown-token var(--space-of-the-whole-thing)']);
    const acme = ':root { --acme-a: 1px; --acme-b: 2px; --acme-c: 3px } [data-theme="dark"] { --acme-a: 2px }';
    const invented = '.a { top: var(--acme-size-of-the-whole-thing) }';
    expect(found({ 'tokens.css': acme, 'src/a.css': invented })).toEqual(['warning unknown-token var(--acme-size-of-the-whole-thing)']);
    expect(found({ 'tokens.css': acme, 'src/a.css': invented, ...script })).toEqual(['error unknown-token var(--acme-size-of-the-whole-thing)']);
  });

  it('is most likely in a file that is not listed, where there are many', () => {
    const many = Array.from({ length: 12 }, (_, at) => `.a${at} { top: var(--other-${at}) }`).join(' ');
    const all = inStyles(`${many} .b { color: var(--text-x-link) } .c { color: var(--link-txt) }`);
    expect(all.filter((one) => one.startsWith('error'))).toEqual(['error unknown-token var(--link-txt)']);
  });

  it('is a warning when no name here starts like it, or it is a setting', () => {
    expect(found({ 'tokens.css': TOKENS, 'src/a.css': '.a { top: var(--library-top) }', ...script })).toEqual([
      'warning unknown-token var(--library-top)',
    ]);
    const settings = '.a { top: var(--mod-a, 1px); left: var(--mod-b, 1px); right: var(--mod-right) }';
    expect(found({ 'tokens.css': TOKENS, 'src/a.css': settings, ...script })).toEqual(['warning unknown-token var(--mod-right)']);
  });

  it('is fine where it is in Tailwind\'s theme', () => {
    const css = '@import "tailwindcss"; .a { font-family: var(--font-mono); gap: var(--spacing); color: var(--color-white) }';
    expect(inStyles(css)).toEqual([]);
  });

  it('is fine where Sass sets it, or the selector asks for it', () => {
    const css = '.a { top: var(--from-sass) } [style*="--from-script"] { color: var(--from-script) }';
    expect(found({ 'tokens.css': TOKENS, 'src/a.css': css, 'src/b.scss': ':root { --from-sass: 1px; }' })).toEqual([]);
  });

  it('is fine where what it is handed to has something else to use', () => {
    const tokens = TOKENS.replace(':root {', ':root { --acme-a: 1; --acme-b: 1; --acme-c: 1; ');
    const css = '.a { --size: var(--acme-nope-at-all); width: var(--size, 8px) }';
    expect(found({ 'tokens.css': tokens, 'src/a.css': css, ...script })).toEqual([]);
  });
});

describe('where strays hide', () => {
  const tokens = `${TOKENS} :root { --duration-fast: 120ms; --duration-slow: 240ms; --easing-standard: cubic-bezier(0.2, 0, 0, 1); --z-menu: 100; --z-modal: 200; --font-weight-regular: 400; --font-weight-semibold: 600;
    --border-line: #cbd5e1; --surface-hover: #cbd5e1 } [data-theme='dark'] { --border-line: #475569; --surface-hover: #475569 }`;
  it.each([
    ['in place of a name nothing has', '.a { gap: var(--a-gap, 8px) }', 'warning off-scale 8px'],
    ['as a color in place of one', '.a { color: var(--a-color, #123456) }', 'warning raw-color #123456'],
    ["in a component's own size", '.a { --a-padding: 22px }', 'warning off-scale 22px'],
    ["as the browser's own color", '.a { background: Canvas }', 'warning raw-color Canvas'],
    ['as the ring that is only a color in an outline', '.a { outline: 5px auto -webkit-focus-ring-color }', 'warning raw-color -webkit-focus-ring-color'],
    ['as text painted over its color', '.a { -webkit-text-fill-color: #1e293b }', 'error raw-color #1e293b'],
    ["as a theme of the component's own", '.a { color: light-dark(#111, #eee) }', 'warning raw-color #111'],
    ['as a curve with a name', '.a { transition: color var(--duration-fast) ease-out }', 'warning off-scale ease-out'],
    ['as a pace no token has', '.a { animation: in 200ms }', 'warning off-scale 200ms'],
    ['as a layer', '.a { z-index: 9999 }', 'warning off-scale 9999'],
    ['in the limits of a fluid size', '.a { font-size: clamp(13px, 2vw, 16px) }', 'warning off-scale 13px'],
    ['as a weight with a name', '.a { font-weight: bold }', 'warning off-scale bold'],
    ["as the system's own curve, written another way", '.a { transition: color var(--duration-fast) cubic-bezier(.2, 0, 0, 1) }', 'error off-scale cubic-bezier(.2, 0, 0, 1)'],
    ['as a token set again in a component', '.a { --surface: #ffffff }', 'warning raw-color #ffffff'],
    ['beside a token, in the limits of a size', '.a { padding: max(10px, var(--space-2)) }', 'warning off-scale 10px'],
    ["as a token that's for something else", '.a { background: var(--border-line) }', 'warning wrong-role var(--border-line)'],
  ])('%s', (_, css, finding) => expect(found({ 'tokens.css': tokens, 'src/a.css': css })).toContain(finding));

  it.each([
    ['the fallback of a token that is there', '.a { color: var(--text, #123456) }'],
    ['an endless animation', '.a { animation: spin 900ms linear infinite }'],
    ['a line drawn with a background', '.a { background: var(--border-line); height: 1px } .a-separator { background: var(--border-line) }'],
    ['colors the browser picks, when it does', '@media (forced-colors: active) { .a { border-color: Highlight } }'],
    ['an alias of the right token', '.a { --a-padding: var(--space-2) }'],
  ])('but not as %s', (_, css) => expect(found({ 'tokens.css': tokens, 'src/a.css': css })).toEqual([]));
});

// From Homarr and Remnawave, whose widgets keep pixel scales of their own (accuracy/README.md).
describe('a size on a scale of its own', () => {
  const own = '.a { gap: 10px } .b { padding: 12px } .c { margin: 6px } .d { padding: 14px } .e { margin: 18px } .f { padding: 16px }';
  it("is a warning where most of a file's sizes are ones no token has", () => {
    expect(inStyles(own)).toContain('warning off-scale 16px');
    expect(inStyles(own)).not.toContain('error off-scale 16px');
  });
  it('is still an error where the file mostly writes the scale by hand', () => {
    expect(inStyles('.a { gap: 8px } .b { padding: 16px } .c { margin: 8px } .d { padding: 14px } .e { margin: 16px } .f { color: var(--text) }')).toContain('error off-scale 16px');
  });
  // CLI Manager's and TorBox's stylesheets, from the seventeenth unseen round, among others: across five rounds, size
  // errors in files like these were right 15 times in 48.
  it("is a warning in a file that uses none of the system's tokens and has a size of its own", () => {
    const loose = '.a { gap: 8px } .b { padding: 16px } .c { margin: 8px } .d { padding: 14px }';
    const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
    mkdirSync(join(root, 'src'));
    writeFileSync(join(root, 'tokens.css'), TOKENS);
    writeFileSync(join(root, 'src/a.css'), loose);
    const themes = [{ name: 'light', selector: ':root' }, { name: 'dark', selector: "[data-theme='dark']" }];
    const sixteen = check({ css: [join(root, 'tokens.css')], styles: [join(root, 'src')], root, themes }).findings.find(({ value }) => value === '16px');
    expect(sixteen!.severity).toBe('warning');
    expect(sixteen!.message).toContain("Nothing in this file uses the system's tokens");
    // One token read, or none of its own, and it's an error.
    expect(inStyles(`${loose} .e { color: var(--text) }`)).toContain('error off-scale 16px');
    expect(inStyles('.a { gap: 8px } .b { padding: 16px }')).toContain('error off-scale 16px');
  });
  it('is an error in code that gives components a step of the scale', () => {
    const code = "export const A = () => <Stack gap=\"md\"><div style={{ padding: '16px', margin: '14px' }} /></Stack>;";
    expect(found({ 'tokens.css': TOKENS, 'src/a.tsx': code })).toContain('error off-scale 16px');
  });
  // CLEAR's, Moonlit's and Next Level Blog's stylesheets, from the eighteenth unseen round, among others: across seven
  // rounds, stylesheet size errors in projects that size components by number as often as by step were right 14 times in 58.
  it('is a warning in a stylesheet of a project that sizes its components by number as often as by step', () => {
    const sheet = '.a { padding: 16px; color: var(--text) }';
    const byNumber = "export const A = () => <Stack gap={8} p=\"md\"><Box mt={12} /></Stack>;";
    expect(found({ 'tokens.css': TOKENS, 'src/a.css': sheet, 'src/a.tsx': byNumber })).toContain('warning off-scale 16px');
    // Steps more often than numbers, and it's an error, as it is in the code itself.
    const bySteps = "export const A = () => <Stack gap=\"xs\" p=\"md\"><Box mt={12} /></Stack>;";
    expect(found({ 'tokens.css': TOKENS, 'src/a.css': sheet, 'src/a.tsx': bySteps })).toContain('error off-scale 16px');
    const inCode = "export const A = () => <Stack gap={8} p=\"md\"><div style={{ padding: '16px', color: 'var(--text)' }} /></Stack>;";
    expect(found({ 'tokens.css': TOKENS, 'src/a.tsx': inCode })).toContain('error off-scale 16px');
  });
});

// From five apps the rules hadn't seen (tldraw, qBittorrent, Docmost, VueUse's docs, Biome's site),
// judged by readers who didn't see the severities.
describe('what readers judged wrong on unseen apps', () => {
  const messages = (css: string) => {
    const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
    mkdirSync(join(root, 'src'));
    writeFileSync(join(root, 'tokens.css'), TOKENS);
    writeFileSync(join(root, 'src/a.css'), css);
    const themes = [{ name: 'light', selector: ':root' }, { name: 'dark', selector: "[data-theme='dark']" }];
    return check({ css: [join(root, 'tokens.css')], styles: [join(root, 'src')], root, themes }, { strict: true }).findings;
  };

  it("leaves a syntax highlighter's palette to it", () => {
    expect(inStyles('.token.keyword { color: #c678dd } pre[class*="language-"] { color: #abb2bf } .hljs-string { color: #98c379 }')).toEqual([
      'warning raw-color #c678dd',
      'warning raw-color #abb2bf',
      'warning raw-color #98c379',
    ]);
    expect(inStyles('.keyword { color: #1a4fd0 }')).toEqual(['error raw-color #1a4fd0']);
  });

  it('points text on a surface of its own at a token that stays put', () => {
    const [white] = messages('.a { color: white; background: var(--blue-600) }');
    expect([white!.severity, white!.suggestions]).toEqual(['warning', ['--white']]);
    expect(white!.message).toContain("so it's right that it doesn't follow the theme");
    // Red in each theme is still a surface of its own.
    expect(messages('.a { color: white; background: light-dark(#e56458, #ff6b6b) }')[0]!.suggestions).toEqual(['--white']);
    // With no such token there's nothing to stray to.
    expect(inStyles('.a { color: #fefefe; background: var(--blue-600) }')).toEqual(['warning raw-color #fefefe']);
    // On the page, it should follow the theme.
    expect(messages('.a { color: #1e293b; background: var(--surface) }')[0]!.message).toContain("can't follow the theme");
  });

  // A weight a token has was right 7 times in 16, so it's a warning.
  it('reads bold as 700', () => {
    const tokens = TOKENS.replace(':root {', ':root { --font-weight-regular: 400; --font-weight-bold: 700; ');
    expect(found({ 'tokens.css': tokens, 'src/a.css': '.a { font-weight: bold }' })).toEqual(['warning off-scale bold']);
  });

  it('takes a size beside one no token has as chosen with it', () => {
    expect(inStyles('.a { padding: 6px 16px }')).toEqual(['warning off-scale 6px', 'warning off-scale 16px']);
    expect(inStyles('.a { padding: 8px 16px }')).toEqual(['error off-scale 8px', 'error off-scale 16px']);
  });
});

// On projects it hadn't seen, a value that matched a token for another job was wrong almost every time.
describe('a value that is a token’s', () => {
  const tokens = TOKENS.replace(
    ':root {',
    `:root { --z-index-dropdown: 100; --z-index-modal: 200; --leading-desktop: 1.25; --leading: calc(var(--leading-desktop) * 1rem);
      --callout-warning-border: #fca5a5; --border-default: #d0d7de;`,
  ).replace("'] {", "'] { --callout-warning-border: #7f1d1d; --border-default: #30363d;");
  const styled = (css: string) => found({ 'tokens.css': tokens, 'src/a.css': css });

  it('is an error where the token is for that job', () => {
    expect(styled('.a { margin-top: 16px }')).toEqual(['error off-scale 16px']);
    expect(styled('.a { border: 1px solid #d0d7de }')).toEqual(['error raw-color #d0d7de']);
  });

  it('but a warning for a layer, which any number could be', () => {
    expect(styled('.a { z-index: 100 }')).toEqual(['warning off-scale 100']);
  });

  it('or a scroll offset, which isn’t the space between things', () => {
    expect(styled('.a { scroll-margin-top: 16px }')).toEqual(['warning off-scale 16px']);
  });

  it('or a color of a token for a thing of its own, such as a callout', () => {
    expect(styled('.a { border: 1px solid #fca5a5 }')).toEqual(['warning raw-color #fca5a5']);
  });

  it('and a number multiplied into a length isn’t a line height', () => {
    expect(styled('.a { line-height: 1.25 }').join()).not.toContain('error');
    expect(styled('.a { line-height: 1.2 }')).toEqual(['error off-scale 1.2']);
  });

  // Right 5 times in 49 across seven rounds of apps: CodeMirror's 1.6, a prose 1.55, a badge's 1.4, each equal to one
  // of Mantine's line heights, which go with a font size of their own. A system's own are still errors, as above.
  it("or a line height a package sets, which goes with the text it's for", () => {
    const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
    mkdirSync(join(root, 'node_modules/ui'), { recursive: true });
    mkdirSync(join(root, 'src'));
    writeFileSync(join(root, 'node_modules/ui/vars.css'), ":root { --line-height-sm: 1.4; --line-height-md: 1.55; --space-2: 8px; --space-4: 16px } [data-theme='dark'] { --space-4: 16px }");
    writeFileSync(join(root, 'src/a.css'), '.a { line-height: 1.4; margin: 16px } .b { gap: var(--space-4) }');
    const themes = [{ name: 'light', selector: ':root' }, { name: 'dark', selector: "[data-theme='dark']" }];
    const { findings } = check({ css: [join(root, 'node_modules/ui/vars.css')], styles: [join(root, 'src')], root, themes }, { strict: true });
    expect(findings.map(({ severity, value }) => `${severity} ${value}`)).toEqual(['warning 1.4', 'error 16px']);
  });
});

// Across nine rounds of apps, a size that equaled only a package's token, in a project that used that step less often
// than it wrote the value, was right 5 times in 62, and never in the last three rounds: Latelier, Wikisim and Cursor
// Canvas write their sizes by hand, and one of them lands on Mantine's `md` by chance.
describe('a size that is a step the project hardly uses', () => {
  const PACKAGE = ":root { --ui-spacing-md: 16px; --ui-spacing-lg: 20px; --ui-radius-sm: 4px; --ui-font-size-sm: 14px; --ui-font-size-lg: 18px } [data-theme='dark'] { --ui-spacing-md: 16px }";
  const inApp = (files: Record<string, string>, own = '') => {
    const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
    for (const [name, text] of Object.entries({ 'node_modules/ui/vars.css': PACKAGE, 'src/theme.css': own, ...files })) {
      mkdirSync(dirname(join(root, name)), { recursive: true });
      writeFileSync(join(root, name), text);
    }
    const themes = [{ name: 'light', selector: ':root' }, { name: 'dark', selector: "[data-theme='dark']" }];
    const css = [join(root, 'node_modules/ui/vars.css'), ...(own ? [join(root, 'src/theme.css')] : [])];
    const { findings } = check({ css, styles: [join(root, 'src')], root, themes }, { strict: true });
    return findings.filter(({ rule }) => rule === 'off-scale').map(({ severity, value }) => `${severity} ${value}`);
  };

  it('is a warning where nothing uses the step', () => {
    expect(inApp({ 'src/a.css': '.a { margin: 16px }' })).toEqual(['warning 16px']);
  });

  it('or where the project writes the value more often than it uses the step', () => {
    expect(inApp({ 'src/a.css': '.a { margin: 16px } .b { padding: 16px } .c { gap: var(--ui-spacing-md) }' })).toEqual(['warning 16px', 'warning 16px']);
  });

  it('and an error where it uses the step at least as often', () => {
    expect(inApp({ 'src/a.css': '.a { margin: 16px } .b { gap: var(--ui-spacing-md) }' })).toEqual(['error 16px']);
  });

  it('counts a step given to a component or read off the theme', () => {
    const app = `export const A = ({ theme }) => <Stack gap="md" p="md"><Text size="sm" style={{ margin: 16, padding: 16, fontSize: 14 }}>a</Text></Stack>;`;
    expect(inApp({ 'src/A.tsx': app })).toEqual(['error 16px', 'error 16px', 'error 14px']);
    expect(inApp({ 'src/A.tsx': app.replace('gap="md" p="md"', 'gap={8}').replace(' size="sm"', '') })).toEqual(['warning 16px', 'warning 16px', 'warning 14px']);
    expect(inApp({ 'src/A.tsx': `const a = { margin: theme.spacing.md };\nexport const A = () => <div style={{ margin: 16 }} />;` })).toEqual(['error 16px']);
  });

  it('but a token the project declares itself is its own, used or not', () => {
    expect(inApp({ 'src/a.css': '.a { margin: 20px }' }, ':root { --ui-spacing-lg: 20px }')).toEqual(['error 20px']);
  });
});

// Scrollbar thumbs were wrong 5 times in 5 on apps it hadn't seen, and radii that make a circle or a pill 8 times in 8.
describe('a size on a shape no scale is for', () => {
  const tokens = TOKENS.replace(':root {', ':root { --radius-sm: 4px; --radius-md: 8px; ');
  const styled = (css: string) => found({ 'tokens.css': tokens, 'src/a.css': `.use { border-radius: var(--radius-sm); border-radius: var(--radius-md) } ${css}` });

  it('is an error on a card', () => {
    expect(styled('.card { width: 200px; height: 80px; border-radius: 8px }')).toEqual(['error off-scale 8px']);
  });

  it('is a warning on a scrollbar, which is the browser’s', () => {
    expect(styled('.list::-webkit-scrollbar-thumb { border-radius: 4px }')).toEqual(['warning off-scale 4px']);
    expect(styled('.list { &::-webkit-scrollbar-thumb { border-radius: 4px } }')).toEqual(['warning off-scale 4px']);
  });

  it('and where the radius is half the thing or more, which makes a circle or a pill', () => {
    expect(styled('.dot { width: 8px; height: 8px; border-radius: 4px }')).toEqual(['warning off-scale 4px']);
    expect(styled('.pill { height: 1rem; border-radius: 8px }')).toEqual(['warning off-scale 8px']);
    expect(found({ 'tokens.css': tokens, 'src/A.tsx': 'export const A = () => <span style={{ width: 7, height: 7, borderRadius: 4 }} />;' })).toEqual(['warning off-scale 4px']);
    expect(found({ 'tokens.css': tokens, 'src/A.tsx': 'export const A = () => <div style={{ width: 240, borderRadius: 4 }} />;' })).toEqual(['error off-scale 4px']);
  });
});
