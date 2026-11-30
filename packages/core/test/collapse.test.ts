import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { check, roleOfProperty, roleOfToken, suits } from '../src/index.js';
import type { OffplumbConfig } from '../src/index.js';

const fixture = (name: string) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));

const found = (extra: Partial<OffplumbConfig> = {}) =>
  check({
    css: [fixture('collapse.css')],
    themes: [
      { name: 'light', selector: ':root' },
      { name: 'dark', selector: "[data-theme='dark']" },
    ],
    include: ['--pf-*'],
    ...extra,
  }).findings.filter((finding) => finding.rule === 'theme-collapse');

describe('theme-collapse', () => {
  it('finds a part lost on its container, and a state that looks like rest', () => {
    expect(found().map(({ property, severity, pairedWith }) => [property, severity, pairedWith])).toEqual([
      ['--pf-meter-track-bg', 'error', ['--pf-meter-bg']],
      ['--pf-meter-bg-hover', 'warning', ['--pf-meter-bg']],
    ]);
    expect(found()[0]!.message).toContain("different in light and both #1e293b in dark, so it can't be seen on it there");
    expect(found()[0]!.values).toEqual({ light: '#e2e8f0', dark: '#1e293b' });
    expect(found()[0]!.line).toBe(8);
  });

  it('takes an exception', () => {
    expect(found({ allow: [{ name: '--pf-meter-*', reason: 'Testing' }] })).toEqual([]);
    expect(found({ allow: [{ rule: 'theme-collapse', reason: 'Testing' }] })).toEqual([]);
  });

  it('checks only what is included', () => {
    expect(found({ include: ['--pf-panel-*'] })).toEqual([]);
  });
});

describe('roles', () => {
  it.each([
    ['--color-semantic-action-primary-text', 'text'],
    ['--color-semantic-border-muted', 'border'],
    ['--color-semantic-background-disabled', 'background'],
    ['--color-backgroundHover', 'background'],
    ['--color-semantic-action-primary', undefined],
    ['--context', undefined],
  ])('%s is %s', (name, role) => expect(roleOfToken(name)).toBe(role));

  it.each([
    ['color', 'text'],
    ['background-color', 'background'],
    ['border-inline-start-color', 'border'],
    ['border-radius', undefined],
    ['border-width', undefined],
    ['fill', undefined],
    ['--pf-meter-track-bg', 'background'],
  ])('%s takes %s', (property, role) => expect(roleOfProperty(property)).toBe(role));

  it('puts a name that says so first, and one for something else last', () => {
    const order = ['--x-border', '--x-background-disabled', '--x', '--x-background'].sort(
      (a, b) => suits(b, 'background') - suits(a, 'background'),
    );
    expect(order).toEqual(['--x-background', '--x-background-disabled', '--x', '--x-border']);
    expect(suits('--x-background-disabled', 'background', 'disabled')).toBe(4);
  });
});
