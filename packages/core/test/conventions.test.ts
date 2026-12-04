// How design systems other than the one these rules grew up on are written. Each case is from a
// real one: Primer, Web Awesome, Radix Themes, Salt, Mantine, Spectrum, Polaris, Vaadin, Red Hat,
// UI5, Starlight, VitePress, Bootstrap, Bulma, Pico, Tabler, Vant, Element Plus, Carbon, Ionic,
// Shoelace, Docusaurus, shadcn/ui or daisyUI.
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
  }, { strict: true });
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

  it("gives the other themes the page's value where the base theme's own rule sets another (Starlight)", () => {
    // Dark is the page's own, and the site sets more for it under `:root[data-theme='dark']`: light still has `:root`'s.
    const tokens = `
      :root { --gray-2: #eee; --text: var(--gray-2); --bg: var(--gray-9); --gray-9: #111; }
      :root[data-theme='light'] { --gray-2: #222; --gray-9: #fafafa; }
      :root { --neutral-3: #f0f3f5; }
      :root[data-theme=dark] { --text: var(--neutral-3); }`;
    const themes = [
      { name: 'dark', selector: [':root', ':root[data-theme=dark]'] },
      { name: 'light', selector: "[data-theme='light']" },
    ];
    expect(found({ 'tokens.css': tokens }, { themes })).toEqual([]);
  });

  it('do not set a token again in a rule they share', () => {
    const tokens = `
      :root { --gray-100: #f1f5f9; --gray-800: #1e293b; --surface: var(--gray-100); --text: var(--gray-800); }
      .dark { --surface: var(--gray-800); --text: var(--gray-100); }
      :root, .dark { --a-bg: var(--gray-100); --b-bg: var(--gray-100); --c-bg: var(--gray-100); }
      :root { --focus-bg: var(--gray-100); } .dark { --focus-bg: var(--gray-100); }`;
    const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
    writeFileSync(join(root, 'tokens.css'), tokens);
    const themes = [
      { name: 'light', selector: ':root' },
      { name: 'dark', selector: '.dark' },
    ];
    const { findings } = check({ css: [join(root, 'tokens.css')], themes });
    // The shared rule doesn't make dark a copy of light, so setting --focus-bg again is a decision.
    expect(findings.map(({ property, severity }) => `${property} ${severity}`)).toEqual([
      '--a-bg error',
      '--b-bg error',
      '--c-bg error',
      '--focus-bg warning',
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

  it('in light-dark() are strays written out, and not tokens', () => {
    const css = '.a { color: light-dark(var(--gray-800), var(--gray-100)); background: light-dark(#fff, #000) }';
    expect(found({ 'tokens.css': TOKENS, 'src/a.css': css })).toEqual(['raw-color #fff', 'raw-color #000']);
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
    const tokens = ':root { --borderRadius-medium: 6px; --borderRadius-large: 12px; --zIndex-sticky: 100; --zIndex-modal: 200; --text: #111111 } .dark { --text: #eeeeee }';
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

describe('themes, without a selector of their own', () => {
  const root = (files: Record<string, string>) => {
    const folder = mkdtempSync(join(tmpdir(), 'offplumb-'));
    for (const [name, text] of Object.entries(files)) writeFileSync(join(folder, name), text);
    return folder;
  };
  const statics = (config: OffplumbConfig) => check(config).findings.map(({ property, values }) => [property, values]);

  it('can be the two sides of light-dark()', () => {
    const folder = root({
      'tokens.css': `:root { --gray-100: #f1f5f9; --gray-800: #1e293b;
        --surface: light-dark(var(--gray-100), var(--gray-800)); --badge: var(--gray-100); --card: var(--surface); }`,
    });
    expect(
      statics({ css: [join(folder, 'tokens.css')], themes: [{ name: 'light', selector: ':root' }, { name: 'dark' }] }),
    ).toEqual([['--badge', { light: '#f1f5f9', dark: '#f1f5f9' }]]);
  });

  it('can be files of their own', () => {
    const folder = root({
      'base.css': ':host { --gray-100: #f1f5f9; --gray-800: #1e293b; --badge: var(--gray-100); }',
      'light.css': "@import './base.css'; :host { --surface: var(--gray-100); }",
      'dark.css': "@import './base.css'; :host { --surface: var(--gray-800); }",
    });
    const theme = (name: string) => ({ name, selector: ':host', css: [join(folder, `${name}.css`)] });
    const found = check({ themes: [theme('light'), theme('dark')] }).findings;
    expect(found.map(({ property }) => property)).toEqual(['--badge']);
  });

  it('can be a media query', () => {
    const folder = root({
      'tokens.css': `:root { --gray-100: #f1f5f9; --gray-800: #1e293b; --surface: var(--gray-100); --badge: var(--gray-100); }
        @media (prefers-color-scheme:dark) { :root { --surface: var(--gray-800); } }
        @media (prefers-contrast: more) { :root { --badge: var(--gray-800); } }`,
    });
    const themes = [
      { name: 'light', selector: ':root' },
      { name: 'dark', media: '(prefers-color-scheme: dark)' },
    ];
    expect(statics({ css: [join(folder, 'tokens.css')], themes }).map(([property]) => property)).toEqual(['--badge']);
  });
});

describe('a component that says what it is in a theme', () => {
  it('follows it, with a mixin, a selector or a media query', () => {
    const css = `
      .a { background: var(--gray-100); @mixin dark { background: var(--gray-800); } }
      .b { @mixin light { color: var(--gray-800); } @mixin where-dark { color: var(--gray-100); } }
      .c { border-color: var(--gray-100); .dark & { border-color: var(--gray-800); } }
      .d { color: var(--gray-800); }
      .dark .d { color: var(--gray-100); }
      @media (prefers-color-scheme: dark) { .e { fill: var(--gray-100); } }`;
    expect(found({ 'tokens.css': TOKENS, 'src/a.css': css })).toEqual([]);
  });

  it('only for the property and the part it says it about', () => {
    const css = `
      .a { background: var(--gray-100); color: var(--gray-800); @mixin dark { background: var(--gray-800); } }
      .b { background: var(--gray-100); }`;
    expect(found({ 'tokens.css': TOKENS, 'src/a.css': css })).toEqual([
      'primitive-color var(--gray-800)',
      'primitive-color var(--gray-100)',
      // Dark text, on the dark background that only .a's background was given.
      'theme-contrast color',
    ]);
  });
});

describe('a token named for a use', () => {
  it('is not a palette color, even if it is written out and the same everywhere', () => {
    const tokens = `${TOKENS} :root { --border-focus: #005bd3; --success: #15c15d; --red: #ee0000; --sand: #ddccaa; --brick: #331100; }`;
    const css = '.a { outline-color: var(--border-focus); background: var(--success) } .b { background: var(--red) } .c { background: var(--sand) } .d { background: var(--brick) }';
    // And a red that shows on a light page and a dark one may be meant to stay.
    expect(found({ 'tokens.css': tokens, 'src/a.css': css })).toEqual(['primitive-color var(--sand)']);
    expect(found({ 'tokens.css': tokens, 'src/a.css': css }, { palette: ['--brick'] })).toHaveLength(2);
  });

  it('for one theme, or for staying the same, says so', () => {
    const tokens = `${TOKENS} :root { --text-on-light: var(--gray-800); --static-white-text: var(--gray-50); --text-x: var(--gray-800); }`;
    expect(found({ 'tokens.css': tokens })).toEqual(['theme-static-color --text-x']);
  });

  it('can be white on colors that move, if it can be read on all of them', () => {
    const tokens = `${TOKENS}
      :root { --white: #ffffff; --blue-3: #1d4ed8; --blue-9: #a8b1ff;
        --button-bg: var(--blue-3); --button-text: var(--white); --link-bg: var(--blue-3); --link-text: var(--white); }
      .dark { --button-bg: #3e63dd; --link-bg: var(--blue-9); }`;
    expect(found({ 'tokens.css': tokens })).toEqual(['theme-static-color --link-text']);
    const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
    writeFileSync(join(root, 'tokens.css'), tokens);
    const themes = [
      { name: 'light', selector: ':root' },
      { name: 'dark', selector: '.dark' },
    ];
    expect(check({ css: [join(root, 'tokens.css')], themes }).findings[0]!.message).toContain(
      'On --link-bg its contrast in dark is 2.02:1.',
    );
  });
});

describe('what is written in on purpose', () => {
  it('is every hue, a fade, or a color worked out from another', () => {
    const css = `.a { background: conic-gradient(red, yellow, lime, cyan, blue, magenta, red) }
      .b { background: linear-gradient(to top, #000, transparent) }
      .c { background: oklch(from currentColor calc(l + 0.4) c h) }
      .d { background: linear-gradient(#123456, #654321) } .e { background: #123456 }`;
    expect(found({ 'tokens.css': TOKENS, 'src/a.css': css })).toEqual(['raw-color #123456', 'raw-color #654321', 'raw-color #123456']);
  });

  it('is a token set again for a page or a theme, and not for a component', () => {
    const css = '@media print { :root { --surface: #ffffff } } .dark { --surface: #111111 } .card { --surface: #222222; --fill: #222222 }';
    expect(found({ 'tokens.css': TOKENS, 'src/print.css': css })).toEqual(['raw-color #222222', 'raw-color #222222']);
  });

  it('is a token of another scale in a sum', () => {
    const tokens = ':root { --space-2: 8px; --space-3: 12px; --radius-m: 4px; --text: #111111 } .dark { --text: #eeeeee }';
    const css = '.a { padding: calc(var(--radius-m) / 4 + 1em) } .b { padding: var(--radius-m) }';
    expect(found({ 'tokens.css': tokens, 'src/a.css': css })).toEqual(['wrong-scale var(--radius-m)']);
  });
});

describe('where names come from', () => {
  it('can be a style written as text, in Astro, Svelte and scripts', () => {
    const astro = `<style define:vars={{ 'icon-size': size, color }}> .a { width: var(--icon-size); color: var(--color); height: var(--w); gap: var(--nope) } </style>
      <label style={\`--w: \${width}\`}></label>`;
    const svelte = '<p style:--pad={x}></p><Box --gap={y} /><style> .a { padding: var(--pad); gap: var(--gap); margin: var(--nope2) } </style>';
    expect(found({ 'tokens.css': TOKENS, 'src/a.astro': astro, 'src/b.svelte': svelte })).toEqual([
      'unknown-token var(--nope)',
      'unknown-token var(--nope2)',
    ]);
  });

  it('can be other code, which is not checked', () => {
    const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
    writeFileSync(join(root, 'other.ts'), "el.style.setProperty('--x', 1); css`.a { color: #123456 }`");
    const files = { 'tokens.css': TOKENS, 'src/a.css': '.a { width: var(--x) }' };
    expect(found(files)).toEqual(['unknown-token var(--x)']);
    expect(found(files, { reads: [root] })).toEqual([]);
  });

  it('does not matter for a setting that is only handed on, unless it looks like a token', () => {
    const tokens = ':root { --p-bg: #ffffff; --p-fg: #000000; --p-line: #cccccc } .dark { --p-bg: #111111 }';
    const css = '.a { --field-color: var(--mod-color); --x: var(--p-nope); color: var(--mod-color); --y: var(--mod-a) 1px }';
    expect(found({ 'tokens.css': tokens, 'src/a.css': css })).toEqual([
      'unknown-token var(--p-nope)',
      'unknown-token var(--mod-color)',
      'unknown-token var(--mod-a)',
    ]);
  });
});

describe('a palette worked out from itself', () => {
  it('is the same in every theme, with what goes on top of it', () => {
    const tokens = `${TOKENS}
      :root { --red-h: 348deg; --red-s: 100%; --red-l: 70%; --red-05-l: 5%; --red-10-l: 10%; --red-15-l: 15%;
        --red: hsl(var(--red-h), var(--red-s), var(--red-l));
        --red-05: hsl(var(--red-h), var(--red-s), var(--red-05-l));
        --red-10: hsl(var(--red-h), var(--red-s), var(--red-10-l));
        --red-15: hsl(var(--red-h), var(--red-s), var(--red-15-l));
        --red-15-invert: hsl(var(--red-h), var(--red-s), var(--red-10-l));
        --blue: #0066cc; --blue-lt: color-mix(in oklab, var(--blue) 10%, transparent); --blue-fg: var(--gray-50);
        --facebook: #0866ff; --facebook-lt: color-mix(in oklab, var(--facebook) 10%, transparent);
        --white: #ffffff; --gray-0: var(--white); }`;
    expect(found({ 'tokens.css': tokens })).toEqual([]);
  });

  it('does not excuse one worked out from something else', () => {
    const tokens = `${TOKENS} :root { --blue: #0066cc; --card-tint: color-mix(in oklab, var(--blue) 10%, white);
      --level-1: var(--gray-50); --level-2: var(--gray-100); --level-3: var(--gray-100); }`;
    expect(found({ 'tokens.css': tokens })).toEqual([
      'theme-static-color --card-tint',
      'theme-static-color --level-1',
      'theme-static-color --level-2',
      'theme-static-color --level-3',
    ]);
  });
});

describe('a color that shows on a light page and a dark one', () => {
  it('may be deliberate, unless it is gray or half of a static pair', () => {
    const tokens = `${TOKENS}
      :root { --red: #ee0a24; --ash: #777777; --link-color: var(--red); --icon-tone: var(--ash); --note: var(--gray-50);
        --tag-bg: var(--gray-50); --tag-text: var(--red); }`;
    const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
    writeFileSync(join(root, 'tokens.css'), tokens);
    const themes = [
      { name: 'light', selector: ':root' },
      { name: 'dark', selector: '.dark' },
    ];
    const { findings } = check({ css: [join(root, 'tokens.css')], themes });
    expect(Object.fromEntries(findings.map(({ property, severity }) => [property, severity]))).toEqual({
      '--icon-tone': 'warning',
      '--note': 'warning',
      '--tag-bg': 'error',
      '--tag-text': 'warning',
    });
  });
});

describe('whole stylesheets', () => {
  it('can set a theme under any name', () => {
    const tokens = `:root { --a: #111111; --b: #222222; --c: #333333; --d: #444444; --e: #555555; --f: #666666; } .dark { --a: #eeeeee }`;
    const theme = '.style-sera { --a: #010101; --b: #020202; --c: #030303; --d: #040404; --e: #050505; --f: #060606; }';
    const system = '@media (prefers-color-scheme: dark) { :root:not([data-theme]) { color-scheme: dark; --a: #0a0a0a } }';
    expect(found({ 'tokens.css': tokens, 'src/a.css': `${theme} ${system} .card { --z: #070707; color: var(--a) }` })).toEqual([
      'raw-color #070707',
    ]);
  });

  it('have classes that are there to be a color', () => {
    const tokens = `${TOKENS} :root { --blue: #001a33 }`;
    const css = '.text-blue { color: var(--blue) } .link-blue:hover { color: var(--blue) } .bluebell { color: var(--blue) }';
    expect(found({ 'tokens.css': tokens, 'src/a.css': css })).toEqual(['primitive-color var(--blue)']);
  });

  it('can be minified and still pair a color with its background', () => {
    const tokens = `${TOKENS} :root{--btn-background:var(--gray-800);--btn-color:var(--gray-50);--btn-border-color:var(--gray-50)}`;
    const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
    writeFileSync(join(root, 'tokens.css'), tokens);
    const themes = [
      { name: 'light', selector: ':root' },
      { name: 'dark', selector: '.dark' },
    ];
    const { findings } = check({ css: [join(root, 'tokens.css')], themes });
    expect(findings.map(({ property, severity }) => `${property} ${severity}`)).toEqual([
      '--btn-border-color warning',
    ]);
  });

  it('write black into shadows, and tints, which is a warning', () => {
    const css = `.a { box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2) } .b { box-shadow: 0 1px color-mix(in oklab, #000 10%, transparent) }
      .c { color: rgba(0, 0, 0, 0.2) } .e { color: #222222 } .f { color: var(--surface) } .d { --light: #ffffff; --panel-dark: #000000 }`;
    const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
    writeFileSync(join(root, 'tokens.css'), TOKENS);
    writeFileSync(join(root, 'a.css'), css);
    const themes = [
      { name: 'light', selector: ':root' },
      { name: 'dark', selector: '.dark' },
    ];
    const { findings } = check({ css: [join(root, 'tokens.css')], styles: [join(root, 'a.css')], themes }, { strict: true });
    expect(findings.map(({ value, severity }) => `${value} ${severity}`)).toEqual([
      'rgba(0, 0, 0, 0.2) warning',
      '#000 warning',
      'rgba(0, 0, 0, 0.2) warning',
      '#222222 warning',
    ]);
  });
});
