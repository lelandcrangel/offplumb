import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { check, contrast, findPairs, healthScore, loadConfig, luminance } from '../src/index.js';
import type { OffplumbConfig } from '../src/index.js';

const fixture = (name: string) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));

const configFor = (file: string, extra: Partial<OffplumbConfig> = {}): OffplumbConfig => ({
  css: [fixture(file)],
  themes: [
    { name: 'light', selector: ':root' },
    { name: 'dark', selector: "[data-theme='dark']" },
  ],
  include: ['--pf-*'],
  ...extra,
});

const severities = (config: OffplumbConfig) =>
  Object.fromEntries(check(config).findings.map((finding) => [finding.property, finding.severity]));

describe('theme-static-color, in pairs', () => {
  const found = severities(configFor('pairs.css'));

  it('says nothing about an inverted static pair', () => {
    expect(found['--pf-tooltip-bg']).toBeUndefined();
    expect(found['--pf-tooltip-text']).toBeUndefined();
  });

  it('pairs a hover background with the plain text', () => {
    expect(found['--pf-danger-button-bg']).toBeUndefined();
    expect(found['--pf-danger-button-bg-hover']).toBeUndefined();
    expect(found['--pf-danger-button-text']).toBeUndefined();
  });

  it('keeps the neutral badge an error, and says to move both halves', () => {
    expect(found['--pf-badge-bg']).toBe('error');
    expect(found['--pf-badge-text']).toBe('error');
    const badge = check(configFor('pairs.css')).findings.find((f) => f.property === '--pf-badge-bg')!;
    expect(badge.pairedWith).toEqual(['--pf-badge-text']);
    expect(badge.message).toContain('move them together');
  });

  it('warns about a static background when any of its text follows the theme', () => {
    expect(found['--pf-player-bg']).toBe('warning');
    expect(found['--pf-player-label']).toBeUndefined();
  });

  it('says nothing about a pair on a fill, or one that lets the page through', () => {
    expect(found['--pf-faint-bg']).toBeUndefined();
    expect(found['--pf-scrim-bg']).toBeUndefined();
    expect(found['--pf-scrim-text']).toBeUndefined();
  });

  it('takes pairs the names cannot show from the config', () => {
    const on = '--color-semantic-background-disabled';
    const pairs = [{ foreground: '--pf-badge-text', background: on }];
    const message = (extra: Partial<OffplumbConfig>) =>
      check(configFor('pairs.css', extra)).findings.find(({ property }) => property === '--pf-badge-text')!.message;
    expect(message({})).not.toContain('contrast');
    expect(message({ pairs })).toContain(`On ${on} its contrast in dark is`);
  });

  it('turns around when the base theme is dark', () => {
    const themes = [
      { name: 'midnight', selector: ':root', scheme: 'dark' as const },
      { name: 'day', selector: "[data-theme='dark']", scheme: 'light' as const },
    ];
    const dark = severities(configFor('pairs.css', { themes }));
    expect(dark['--pf-tooltip-bg']).toBe('error');
    expect(dark['--pf-badge-bg']).toBeUndefined();
  });

  it('counts warnings as healthy and errors as not', () => {
    const report = check(configFor('pairs.css', { include: ['--pf-tooltip-*', '--pf-badge-*'] }));
    expect(report.stats).toMatchObject({ checked: 4, themeAware: 0, consistent: 2, restated: 0, allowed: 0 });
    expect(healthScore(report)).toBe(50);
  });

  it('passes the badge once both halves move', () => {
    expect(check(configFor('pairs-fixed.css')).findings).toEqual([]);
  });
});

describe('findPairs', () => {
  it('matches a state to the same state first', () => {
    const pairs = findPairs(['--a-bg', '--a-bg-hover', '--a-text', '--a-text-hover']);
    expect(pairs.backgroundsOf('--a-text')).toEqual(['--a-bg']);
    expect(pairs.backgroundsOf('--a-text-hover')).toEqual(['--a-bg-hover']);
  });

  it('does not pair across different stems', () => {
    expect(findPairs(['--a-b-text', '--a-bg']).backgroundsOf('--a-b-text')).toEqual([]);
  });

  it('lets the config replace what the names say', () => {
    const pairs = findPairs(
      ['--a-bg', '--a-text', '--page-bg'],
      [{ foreground: '--a-text', background: '--page-bg' }],
    );
    expect(pairs.backgroundsOf('--a-text')).toEqual(['--page-bg']);
    expect(pairs.foregroundsOn('--a-bg')).toEqual([]);
  });
});

describe('luminance', () => {
  it.each([
    ['#000', 0],
    ['#ffffff', 1],
    ['#ffffffff', 1],
    ['#f00', 0.2126],
    ['rgb(255, 0, 0)', 0.2126],
    ['rgb(100% 0% 0%)', 0.2126],
    ['hsl(0 100% 50%)', 0.2126],
    ['hsl(120deg, 100%, 50%)', 0.7152],
    ['oklch(0.62796 0.25768 29.234)', 0.2126],
    ['oklab(100% 0 0)', 1],
    ['oklch(1 0 none)', 1],
    ['RebeccaPurple', 0.075],
  ])('%s → %f', (value, expected) => {
    expect(luminance(value)).toBeCloseTo(expected, 2);
  });

  it.each(['#ffffff80', 'rgb(0 0 0 / 50%)', 'color-mix(in srgb, #000 8%, transparent)', 'CanvasText', 'rgb(a b c)'])(
    'does not guess at %s',
    (value) => expect(luminance(value)).toBeUndefined(),
  );

  it('gives the WCAG ratio', () => {
    expect(contrast(0, 1)).toBe(21);
    // PitchforkUI's destructive button: white on #d92d20.
    expect(contrast(luminance('#fff')!, luminance('#d92d20')!)).toBeCloseTo(4.83, 1);
  });
});

describe('loadConfig', () => {
  const write = (pairs: unknown) => {
    const path = join(mkdtempSync(join(tmpdir(), 'offplumb-')), 'offplumb.config.json');
    const themes = [
      { name: 'light', selector: ':root' },
      { name: 'dark', selector: '.dark' },
    ];
    writeFileSync(path, JSON.stringify({ css: ['a.css'], themes, pairs }));
    return path;
  };

  it('rejects a pair it could not apply', () => {
    expect(() => loadConfig(write([{ foreground: '--a' }]))).toThrow(/needs a foreground and a background/);
    expect(() => loadConfig(write([{ foreground: '--a', background: '--b-*' }]))).toThrow(/not a pattern/);
    expect(() => loadConfig(write([{ foreground: '--a-*', background: '--a-bg' }]))).not.toThrow();
  });
});
