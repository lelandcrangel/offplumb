import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { check, healthScore, isThemeableColor, ThemeResolver, loadThemeLayers } from '../src/index.js';
import type { OffplumbConfig } from '../src/index.js';

const fixture = (name: string) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));

const themes = [
  { name: 'light', selector: ':root' },
  { name: 'dark', selector: "[data-theme='dark']" },
];

const configFor = (file: string, extra: Partial<OffplumbConfig> = {}): OffplumbConfig => ({
  css: [fixture(file)],
  themes,
  include: ['--pf-*'],
  ...extra,
});

describe('theme-static-color', () => {
  it('flags aliases that point at primitives and so never change theme', () => {
    const report = check(configFor('broken.css'));
    expect(report.findings.map((finding) => finding.property)).toEqual([
      '--pf-badge-neutral-background',
      '--pf-badge-neutral-foreground',
    ]);
    const [background] = report.findings;
    expect(background!.values).toEqual({ light: '#f1f5f9', dark: '#f1f5f9' });
    expect(background!.chain).toEqual(['--pf-badge-neutral-background', '--color-gray-100']);
    expect(background!.suggestions).toEqual(['--color-semantic-background-disabled']);
    expect(background!.line).toBe(5);
  });

  it('passes once the aliases go through the semantic layer', () => {
    const report = check(configFor('fixed.css'));
    expect(report.findings).toEqual([]);
    expect(report.stats).toMatchObject({ checked: 3, themeAware: 3, consistent: 0, restated: 0, allowed: 0 });
    expect(healthScore(report)).toBe(100);
  });

  it('ignores non-colors and theme-neutral keywords', () => {
    const report = check(configFor('broken.css'));
    const flagged = report.findings.map((finding) => finding.property);
    expect(flagged).not.toContain('--pf-focus-ring-width');
    expect(flagged).not.toContain('--pf-divider');
  });

  it('honors allow entries and counts them toward health', () => {
    const report = check(
      configFor('broken.css', {
        allow: [{ name: '--pf-badge-neutral-*', reason: 'Testing the allow list' }],
      }),
    );
    expect(report.findings).toEqual([]);
    expect(report.stats.allowed).toBe(2);
    expect(healthScore(report)).toBe(100);
  });

  it('checks every alias when no include list is given', () => {
    const report = check({ css: [fixture('broken.css')], themes });
    expect(report.findings.map((finding) => finding.property)).toEqual([
      '--pf-badge-neutral-background',
      '--pf-badge-neutral-foreground',
    ]);
  });
});

describe('ThemeResolver', () => {
  const layers = loadThemeLayers([fixture('fixed.css')], themes);
  const resolver = new ThemeResolver(layers, 'light');

  it('inherits from the base theme and applies overrides', () => {
    expect(resolver.resolve('--pf-badge-neutral-background', 'light').value).toBe('#f1f5f9');
    expect(resolver.resolve('--pf-badge-neutral-background', 'dark').value).toBe('#1e293b');
  });

  it('uses fallbacks and reports missing references', () => {
    expect(resolver.resolveValue('var(--missing, var(--color-gray-700))', 'light').value).toBe('#334155');
    expect(resolver.resolveValue('var(--missing)', 'light').unresolved).toEqual(['--missing']);
  });

  it('resolves references nested inside functions', () => {
    const value = resolver.resolveValue(
      'color-mix(in srgb, var(--color-semantic-text-muted) 35%, transparent)',
      'dark',
    ).value;
    expect(value).toBe('color-mix(in srgb, #e2e8f0 35%, transparent)');
  });
});

describe('isThemeableColor', () => {
  it.each([
    ['#fff', true],
    ['oklch(70% 0.1 200)', true],
    ['color-mix(in srgb, #000 10%, transparent)', true],
    ['transparent', false],
    ['currentColor', false],
    ['light-dark(#fff, #000)', false],
    ['3px', false],
  ])('%s → %s', (value, expected) => {
    expect(isThemeableColor(value)).toBe(expected);
  });
});
