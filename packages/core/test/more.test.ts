// Colors that are wrong where they meet, or that the browser throws away. Each is from a real
// project: VitePress, Polaris, Voyager, Zulip, Primer, pdf.js, Red Hat, fred or PWABuilder.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { check } from '../src/index.js';
import type { OffplumbConfig } from '../src/index.js';

function found(files: Record<string, string>, extra: Partial<OffplumbConfig> = {}) {
  const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), text);
  }
  const { findings } = check({
    css: [join(root, 'tokens.css')],
    styles: Object.keys(files).some((name) => name.startsWith('src/')) ? [join(root, 'src')] : [],
    root,
    themes: [
      { name: 'light', selector: ':root' },
      { name: 'dark', selector: "[data-theme='dark']" },
    ],
    ...extra,
  });
  return findings.map(({ rule, severity, property, value }) => `${severity} ${rule} ${property}${value === undefined ? '' : `: ${value}`}`);
}

const TOKENS = `
  :root { --text: #222222; --surface: #ffffff; --panel-bg: #f8f8f8; --brand-bg: #1d4ed8; --on-brand: #ffffff; --accent: #1a4fd0; }
  [data-theme='dark'] { --text: #eeeeee; --surface: #111111; --panel-bg: #222222; --brand-bg: #a8b1ff; --on-brand: #fefefe; --accent: #1a4fd1; }`;
const inStyles = (css: string) => found({ 'tokens.css': TOKENS, 'src/a.css': css });

describe('text and its background', () => {
  it('can both follow the theme and not be read together', () => {
    expect(inStyles('.a { color: var(--on-brand); background: var(--brand-bg) }')).toEqual(['error theme-contrast color: var(--on-brand)']);
    expect(inStyles('.a { color: var(--text); background: var(--surface) }')).toEqual([]);
  });

  it('can come from two rules, or from the thing a state is of', () => {
    expect(inStyles('.a { color: var(--on-brand) } .a { background: var(--brand-bg) }')).toHaveLength(1);
    expect(inStyles('.a { color: var(--on-brand) } .a:hover { background: var(--brand-bg) }')).toEqual([
      'warning theme-contrast background: var(--brand-bg)',
    ]);
    expect(inStyles('.a { color: var(--on-brand); &.active { background: var(--brand-bg) } }')).toHaveLength(1);
  });

  it('go through a component\'s own properties, where one place sets them', () => {
    expect(inStyles('.a { --bg: var(--brand-bg); color: var(--on-brand); background: var(--bg) }')).toHaveLength(1);
    expect(inStyles('.a { --bg: var(--brand-bg); color: var(--on-brand); background: var(--bg) } .b { --bg: #000 }')).toEqual(['warning raw-color --bg: #000']);
  });

  it('may use a token a component sets for itself, so it is a warning', () => {
    expect(inStyles('.a { color: var(--on-brand); background: var(--brand-bg) } .b { --brand-bg: #000000 }')).toEqual(['warning theme-contrast color: var(--on-brand)']);
  });

  it('may be set again by a selector elsewhere, so it is a warning', () => {
    const css = '.a { color: var(--on-brand); background: var(--brand-bg) } .panel .a { color: #000000 }';
    expect(inStyles(css)).toContain('warning theme-contrast color: var(--on-brand)');
  });

  it('are what a theme\'s own rule makes them', () => {
    const css = '.a { color: var(--on-brand); background: var(--brand-bg) } [data-theme="dark"] .a { color: #000000 }';
    expect(inStyles(css)).toEqual(['warning raw-color color: #000000']);
  });

  it('are nothing to say of when disabled, or faint in the theme they were made in', () => {
    expect(inStyles('.a:disabled { color: var(--on-brand); background: var(--brand-bg) }')).toEqual([]);
    const tokens = TOKENS.replace('--on-brand: #ffffff', '--on-brand: #1d4ed8').replace('--on-brand: #fefefe', '--on-brand: #000000');
    expect(found({ 'tokens.css': tokens, 'src/a.css': '.a { color: var(--on-brand); background: var(--brand-bg) }' })).toEqual([]);
  });

  it('can be the page and a color made for light ones', () => {
    expect(inStyles('.a { color: var(--accent) }')).toEqual(['warning theme-contrast color: var(--accent)']);
    expect(inStyles('.a { color: #0b1526 }')).toEqual(['warning raw-color color: #0b1526']);
    expect(inStyles('.a { color: var(--accent); background: #ffffff }')).not.toContain('warning theme-contrast color: var(--accent)');
  });
});

describe('a state', () => {
  const tokens = TOKENS.replace(':root {', ':root { --row: #ffffff; --row-hover: #eeeeee; ').replace("'] {", "'] { --row: #111111; --row-hover: #111111; ");
  const inRows = (css: string) => found({ 'tokens.css': tokens, 'src/a.css': css });

  it('can look like the thing itself in one theme', () => {
    expect(inRows('.row { background: var(--row) } .row:hover { background: var(--row-hover) }')).toEqual([
      'warning theme-contrast background: var(--row-hover)',
    ]);
  });

  it('can be seen some other way', () => {
    expect(inRows('.row { background: var(--row) } .row:hover { background: var(--row-hover); border-color: var(--text) }')).toEqual([]);
  });
});

describe('stale-twin', () => {
  it('is channels that are not the color\'s', () => {
    const tokens = `${TOKENS} :root { --bg: #ffffff; --bg-rgb: 255, 255, 255; } [data-theme='dark'] { --bg: #1e1e1e; --bg-rgb: 18, 18, 18; }`;
    expect(found({ 'tokens.css': tokens })).toEqual(['error stale-twin --bg-rgb']);
    expect(found({ 'tokens.css': tokens.replace('18, 18, 18', '30, 30, 30') })).toEqual([]);
  });

  it('is found in a rule that no theme in the config names', () => {
    expect(found({ 'tokens.css': `${TOKENS} .pure-black { --bg: black; --bg-rgb: 18 18 18 }` })).toEqual(['error stale-twin --bg-rgb']);
  });
});

describe('invalid-color', () => {
  it.each([
    ['color: 757575'],
    ["fill: 'FieldText'"],
    ['--line: hsl(0deg 0% 20% 60%)'],
    ['--line: #fbfbfe / 40%'],
    ['scrollbar-color: var(--my-track, #eee) var(--my-thumb, #333)'],
  ])('is %s', (declaration) => {
    expect(inStyles(`.a { ${declaration} }`).filter((one) => one.startsWith('error invalid-color'))).toHaveLength(1);
  });

  it.each([['color: #757575'], ['fill: FieldText'], ['--line: hsl(0deg 0% 20% / 60%)'], ['--line: rgb(1, 2, 3, 0.4)'], ['--count: 757575'], ['content: "red"']])(
    'is not %s',
    (declaration) => expect(inStyles(`.a { ${declaration} }`).filter((one) => one.includes('invalid-color'))).toEqual([]),
  );

  it('is a color where its channels belong', () => {
    expect(inStyles('.a { color: rgb(var(--text) / 0.8) }')).toEqual(['error invalid-color color: rgb(var(--text) / 0.8)']);
    const tokens = `${TOKENS} :root { --text-rgb: 34 34 34 }`;
    expect(found({ 'tokens.css': tokens, 'src/a.css': '.a { color: rgb(var(--text-rgb) / 0.8) }' })).toEqual([]);
  });

  it('is a page that is always dark', () => {
    expect(inStyles('html { color-scheme: dark }')).toEqual(['warning invalid-color color-scheme: dark']);
    expect(inStyles('html { color-scheme: light } [data-theme="dark"] { color-scheme: dark }')).toEqual([]);
  });
});

describe('a token only one theme sets', () => {
  it('is missing in the others', () => {
    const tokens = `${TOKENS} [data-theme='dark'] { --thumb-size: 4px }`;
    expect(found({ 'tokens.css': tokens, 'src/a.css': '.a { width: var(--thumb-size) }' })).toEqual(['error unknown-token width: var(--thumb-size)']);
    expect(found({ 'tokens.css': tokens, 'src/a.css': '.a { width: var(--thumb-size, 2px) } [data-theme="dark"] .b { width: var(--thumb-size) }' })).toEqual([]);
  });
});

describe('a token a theme forgot', () => {
  const tokens = `:root { --p-color-bg-a: #fff; --p-color-bg-b: #fff; --p-color-bg-c: #fff; --p-color-bg-d: #fee8eb; --p-color-bg-fill-on: #fff }
    [data-theme='dark'] { --p-color-bg-a: #111; --p-color-bg-b: #111; --p-color-bg-c: #111 }`;

  it('keeps the light surface others like it lose', () => {
    expect(found({ 'tokens.css': tokens })).toEqual(['warning theme-static-color --p-color-bg-d']);
  });

  it('is nothing where others like it are not set either', () => {
    expect(found({ 'tokens.css': tokens.replace('--p-color-bg-b: #111;', '').replace('--p-color-bg-c: #111', '') })).toEqual([]);
  });
});

describe('a copy', () => {
  it('of a color this particular is one, whatever the token is called', () => {
    expect(inStyles('.a { border-color: #1a4fd0 }')).toEqual(['error raw-color border-color: #1a4fd0']);
  });

  it('of what a token is in each theme is one', () => {
    const tokens = `${TOKENS} :root { --gray-60: #777777; --gray-40: #444444; --border-main: light-dark(var(--gray-60), var(--gray-40)) }`;
    expect(found({ 'tokens.css': tokens, 'src/a.css': '.a { border-color: light-dark(var(--gray-60), var(--gray-40)) }' })).toEqual([
      'warning raw-color border-color: light-dark(var(--gray-60), var(--gray-40))',
    ]);
  });

  it('of a gray is one too, and says more where the token is used beside it', () => {
    const tokens = TOKENS.replace(':root {', ':root { --bg-muted: #ededed; ').replace("'] {", "'] { --bg-muted: #333333; ");
    const beside = (css: string) => found({ 'tokens.css': tokens, 'src/a.css': css });
    expect(beside('.a { background: var(--bg-muted) } .b { background: #ededed }')).toEqual(['error raw-color background: #ededed']);
    expect(beside('.b { background: #ededed }')).toEqual(['error raw-color background: #ededed']);
    const own = (name: string) => `.${name} { background: #e1e1e1 } [data-theme="dark"] .${name} { background: #333333 }`;
    expect(inStyles(`${own('a')} ${own('b')} .c { background: #e1e1e1 }`)).toContain('error raw-color background: #e1e1e1');
  });
});

it('reads tokens kept in a script', () => {
  const script = 'import { css } from "lit";\nexport const theme = css`\n  :root { --text-a: #222222; --x-bg: var(--gray-100); --gray-100: #f1f5f9 }\n  [data-theme="dark"] { --text-a: #eeeeee }`;';
  const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
  writeFileSync(join(root, 'theme.ts'), script);
  const themes = [
    { name: 'light', selector: ':root' },
    { name: 'dark', selector: "[data-theme='dark']" },
  ];
  const { findings } = check({ css: [join(root, 'theme.ts')], themes });
  expect(findings.map(({ property, line }) => [property, line])).toEqual([['--x-bg', 3]]);
});
