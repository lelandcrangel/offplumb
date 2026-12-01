import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  check,
  cssName,
  healthScore,
  isThemeableColor,
  loadConfig,
  loadTokenLayers,
  ThemeResolver,
} from '../src/index.js';
import type { OffplumbConfig } from '../src/index.js';

const fixture = (name: string) => fileURLToPath(new URL(`./fixtures/tokens/${name}`, import.meta.url));

const themes = [
  { name: 'light', selector: ':root' },
  { name: 'dark', selector: "[data-theme='dark']", valueAt: ['$extensions', 'pitchfork.dark'] },
];

/** Writes JSON files to a new directory, for the cases one test each is enough for. */
const write = (files: Record<string, unknown>) => {
  const directory = mkdtempSync(join(tmpdir(), 'offplumb-'));
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(directory, name), typeof content === 'string' ? content : JSON.stringify(content));
  }
  return directory;
};
const load = (files: Record<string, unknown>) => loadTokenLayers([write(files)], [{ name: 'light' }]);
const valuesIn = (files: Record<string, unknown>) => {
  const resolver = new ThemeResolver(load(files), 'light');
  return (name: string) => resolver.resolve(name, 'light').value;
};

const byName = (config: OffplumbConfig) =>
  Object.fromEntries(check(config).findings.map((finding) => [finding.property, finding]));

describe('theme-static-color, from token JSON', () => {
  const found = byName({ tokens: [fixture('dtcg')], themes });

  it('finds the neutral badge, with no CSS built', () => {
    const background = found['--color-badge-neutral-background']!;
    expect(background.severity).toBe('error');
    expect(background.values).toEqual({ light: '#f1f5f9', dark: '#f1f5f9' });
    expect(background.chain).toEqual(['--color-badge-neutral-background', '--color-gray-100']);
    expect(background.file).toBe(fixture('dtcg/color.json'));
    expect(background.line).toBe(28);
    expect(found['--color-badge-neutral-foreground']!.severity).toBe('error');
  });

  it('passes the badge that goes through the semantic layer', () => {
    expect(found['--color-badge-fixed-background']).toBeUndefined();
    expect(found['--color-semantic-background-disabled']).toBeUndefined();
  });

  it('checks CSS aliases against the tokens', () => {
    const config = { tokens: [fixture('dtcg')], css: [fixture('aliases.css')], themes, include: ['--pf-*'] };
    const report = check(config);
    expect(report.findings.map((finding) => finding.property)).toEqual([
      '--pf-badge-neutral-background',
      '--pf-badge-neutral-foreground',
    ]);
    expect(report.findings[0]!.file).toBe(fixture('aliases.css'));
    expect(report.findings[0]!.suggestions).toContain('--color-semantic-background-disabled');
  });

  it('reads the older Style Dictionary format', () => {
    const config = {
      tokens: [fixture('legacy')],
      themes: [{ name: 'light' }, { name: 'dark', valueAt: 'darkValue' }],
    };
    expect(Object.keys(byName(config))).toEqual(['--color-badge']);
  });

  it('reads themes kept in their own files', () => {
    const config = {
      tokens: [fixture('files/primitives.json')],
      themes: [
        { name: 'light', tokens: [fixture('files/light.json')] },
        { name: 'dark', tokens: [fixture('files/dark.json')] },
      ],
    };
    expect(Object.keys(byName(config))).toEqual(['--badge']);
  });

  it('refuses a theme that declares nothing', () => {
    const wrong = [themes[0]!, { name: 'dark', valueAt: ['$extensions', 'dark'] }];
    expect(() => check({ tokens: [fixture('dtcg')], themes: wrong })).toThrow(/"dark" theme declares nothing/);
  });
});

describe('a value a theme sets again', () => {
  /** A light surface that dark repeats, and one that uses it. */
  const repeated = (dark = '#f1f5f9') => {
    const set = (value: string, night?: string) => ({ $value: value, ...(night && { $extensions: { night } }) });
    const directory = write({
      'a.json': {
        gray: { 100: set('#f1f5f9'), 800: set('#1e293b') },
        surface: set('{gray.100}', '{gray.800}'),
        page: { bg: set('{gray.100}', '{gray.800}'), text: set('{gray.800}', '{gray.100}') },
        status: { surface: set('{gray.100}', dark === '#f1f5f9' ? '{gray.100}' : dark) },
        card: { bg: set('{status.surface}') },
        action: { text: set('#ffffff', '#ffffff') },
        button: { text: set('{action.text}') },
      },
    });
    return { tokens: [directory], themes: [{ name: 'light' }, { name: 'dark', valueAt: ['$extensions', 'night'] }] };
  };

  it('is one warning, on the token, that says what it changes, where it is a light surface', () => {
    const found = byName(repeated());
    const token = found['--status-surface']!;
    expect(token.severity).toBe('warning');
    expect(token.restated).toEqual(['--status-surface']);
    expect(token.message).toContain('because it is set again');
    expect(token.message).toContain('also why --card-bg is the same everywhere');
    expect(found['--card-bg']).toBeUndefined();
    expect(byName(repeated('#111111'))['--status-surface']).toBeUndefined();
  });

  it('is a decision, where it is white text', () => {
    expect(Object.keys(byName(repeated()))).toEqual(['--status-surface']);
    expect(Object.keys(byName({ tokens: [fixture('dtcg')], themes }))).toEqual([
      '--color-badge-neutral-background',
      '--color-badge-neutral-foreground',
    ]);
  });

  it('is on what uses it, when the token itself is not checked', () => {
    const found = byName({ ...repeated(), include: ['--card-*'] });
    expect(found['--card-bg']!.severity).toBe('warning');
    expect(found['--card-bg']!.message).toContain('because --status-surface is set again');
  });

  it('is allowed everywhere by allowing the token that sets it', () => {
    const allow = [{ name: '--color-semantic-action-text', reason: 'White on every action color' }];
    const report = check({ tokens: [fixture('dtcg')], themes, allow });
    expect(report.findings.map((finding) => finding.property)).toEqual([
      '--color-badge-neutral-background',
      '--color-badge-neutral-foreground',
    ]);
    expect(report.stats.allowed).toBe(2);
  });

  it('counts toward health', () => {
    const report = check({ tokens: [fixture('dtcg')], themes, include: ['--color-button-*', '--color-badge-*'] });
    expect(report.stats).toMatchObject({ checked: 5, themeAware: 2, consistent: 0, restated: 1, allowed: 0 });
    expect(healthScore(report)).toBe(60);
  });

  it('means nothing when the theme is a full copy of the base', () => {
    const base = {
      gray: { 100: { $value: '#f1f5f9' }, 800: { $value: '#1e293b' } },
      surface: { $value: '{gray.100}' },
      badge: { bg: { $value: '{gray.100}' } },
      chip: { $value: '{gray.100}' },
    };
    const directory = write({ 'light.json': base, 'dark.json': { ...base, surface: { $value: '{gray.800}' } } });
    const found = byName({
      themes: [
        { name: 'light', tokens: [join(directory, 'light.json')] },
        { name: 'dark', tokens: [join(directory, 'dark.json')] },
      ],
    });
    expect(found['--badge-bg']!.severity).toBe('error');
    expect(found['--surface']).toBeUndefined();
  });

  it('means nothing on a primitive', () => {
    const directory = write({
      'base.json': {
        gray: { 100: { $value: '#f1f5f9' }, 800: { $value: '#1e293b' } },
        surface: { $value: '{gray.100}' },
        badge: { bg: { $value: '{gray.100}' } },
      },
      'dark.json': { gray: { 100: { $value: '#f1f5f9' } }, surface: { $value: '{gray.800}' } },
    });
    const found = byName({
      tokens: [join(directory, 'base.json')],
      themes: [{ name: 'light' }, { name: 'dark', tokens: [join(directory, 'dark.json')] }],
    });
    expect(found['--badge-bg']!.severity).toBe('error');
  });
});

describe('cssName', () => {
  // What Style Dictionary 5.8's name/kebab gives for the same paths.
  it.each([
    [['color', 'semantic', 'action', 'primaryHover'], '--color-semantic-action-primary-hover'],
    [['font', 'size', '2xs'], '--font-size-2xs'],
    [['color', 'acid green'], '--color-acid-green'],
    [['color', 'accent', '$root'], '--color-accent'],
    [['color', 'HTMLLink'], '--color-html-link'],
    [['space', '1_5'], '--space-1-5'],
  ])('%j → %s', (path, name) => expect(cssName(path)).toBe(name));

  it('adds the prefix', () => expect(cssName(['color', 'text'], 'acme')).toBe('--acme-color-text'));
});

describe('loadTokenLayers', () => {
  it.each([
    [{ colorSpace: 'srgb', components: [1, 0, 1] }, '#ff00ff'],
    [{ colorSpace: 'srgb', components: [1, 0, 1], alpha: 0.5 }, 'rgb(255 0 255 / 0.5)'],
    [{ colorSpace: 'hsl', components: ['none', 50, 40] }, 'hsl(none 50% 40%)'],
    [{ colorSpace: 'oklch', components: [0.7, 0.1, 200], alpha: 1 }, 'oklch(0.7 0.1 200)'],
    [{ colorSpace: 'display-p3', components: [0, 1, 0] }, 'color(display-p3 0 1 0)'],
  ])('writes the color %j as %s', (color, css) => {
    const value = valuesIn({ 'a.json': { c: { $value: color } } })('--c');
    expect(value).toBe(css);
    expect(isThemeableColor(value)).toBe(true);
  });

  it('writes composite values without taking them for colors', () => {
    const resolver = new ThemeResolver(loadTokenLayers([fixture('dtcg')], themes), 'light');
    const { value } = resolver.resolve('--shadow-sm', 'light');
    expect(value).toBe('rgb(15 23 42 / 8%) 0px 1px 2px');
    expect(isThemeableColor(value)).toBe(false);
  });

  it('follows references inside a longer value', () => {
    const value = valuesIn({ 'a.json': { w: { $value: '1px' }, b: { $value: '{w} solid { w }' } } });
    expect(value('--b')).toBe('1px solid 1px');
  });

  it('follows JSON pointers to tokens and into values', () => {
    const value = valuesIn({
      'a.json': {
        'x/y': { $value: '#fff' },
        alias: { $ref: '#/x~1y' },
        blue: { $value: { colorSpace: 'srgb', components: [0, 0, 1] } },
        mixed: {
          $value: { colorSpace: 'srgb', components: [1, 0, { $ref: '#/blue/$value/components/2' }] },
        },
      },
    });
    expect(value('--alias')).toBe('#fff');
    expect(value('--mixed')).toBe('#ff00ff');
  });

  it('merges files in order, the later token winning', () => {
    const value = valuesIn({
      'a.json': { c: { one: { $value: '1' }, two: { $value: '2' } } },
      'b.json': { c: { two: { $value: '3' } } },
      '$themes.json': [],
      'x.resolver.json': {},
    });
    expect(value('--c-one')).toBe('1');
    expect(value('--c-two')).toBe('3');
  });

  it('gives a group what it extends, keeping its own', () => {
    const value = valuesIn({
      'a.json': {
        primary: { $extends: '{button}', bg: { $value: '#00f' } },
        button: { bg: { $value: '#ccc' }, text: { $value: '#000' }, hover: { bg: { $value: '#ddd' } } },
      },
    });
    expect(value('--primary-bg')).toBe('#00f');
    expect(value('--primary-text')).toBe('#000');
    expect(value('--primary-hover-bg')).toBe('#ddd');
  });

  it.each([
    ['a missing reference', { a: { $value: '{nope}' } }, /a\.json:1 \(a\): \{nope\} is not a token/],
    ['a cycle', { a: { $value: '{b}' }, b: { $value: '{a}' } }, /refers back to itself/],
    ['a pointer to nothing', { a: { $ref: '#/nope' } }, /points at nothing/],
    ['a pointer cycle', { a: { $value: { $ref: '#/a/$value' } } }, /refers back to itself/],
    ['a token holding tokens', { a: { $value: '1', b: { $value: '2' } } }, /Move its own value to "\$root"/],
    ['two paths with one name', { aB: { $value: '1' }, 'a-b': { $value: '2' } }, /are both --a-b/],
    ['extending a token', { a: { $extends: '{b}' }, b: { $value: '1' } }, /which is not a group/],
    ['a circle of extends', { a: { $extends: '{b}' }, b: { $extends: '{a}' } }, /goes around in a circle/],
    ['broken JSON', '{\n  "a": {', /a\.json:2: /],
    ['a list', '[]', /must be a JSON object/],
  ])('rejects %s', (_, content, message) => expect(() => load({ 'a.json': content })).toThrow(message));

  it('rejects a file it cannot read', () => {
    expect(() => loadTokenLayers(['/nope.json'], [{ name: 'light' }])).toThrow(/not found/);
    const directory = write({ 'x.resolver.json': {} });
    expect(() => loadTokenLayers([join(directory, 'x.resolver.json')], [{ name: 'light' }])).toThrow(
      /aren't supported yet/,
    );
  });
});

describe('loadConfig', () => {
  it('finds token files next to the config, for the base and each theme', () => {
    const directory = write({
      'offplumb.config.json': {
        tokens: ['base.json'],
        themes: [{ name: 'light' }, { name: 'dark', tokens: ['dark.json'] }],
      },
    });
    const config = loadConfig(join(directory, 'offplumb.config.json'));
    expect(config.tokens).toEqual([join(directory, 'base.json')]);
    expect(config.themes[1]!.tokens).toEqual([join(directory, 'dark.json')]);
  });

  it('needs tokens or CSS', () => {
    const directory = write({ 'c.json': { themes: [{ name: 'light' }, { name: 'dark' }] } });
    expect(() => loadConfig(join(directory, 'c.json'))).toThrow(/under "css" or "tokens"/);
  });
});
