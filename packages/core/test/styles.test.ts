import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { check, checkCode, healthScore, loadConfig, measure, readStyles, scalesOf } from '../src/index.js';
import type { OffplumbConfig } from '../src/index.js';

const fixture = (name: string) => fileURLToPath(new URL(`./fixtures/styles/${name}`, import.meta.url));

const configFor = (file: string, extra: Partial<OffplumbConfig> = {}): OffplumbConfig => ({
  css: [fixture('tokens.css')],
  themes: [
    { name: 'light', selector: ':root' },
    { name: 'dark', selector: "[data-theme='dark']" },
  ],
  // Only the code rules: the fixture's tokens hold nothing the theme rule checks.
  include: ['--none'],
  styles: [fixture(file)],
  ...extra,
});

const found = (config: OffplumbConfig) =>
  check(config, { strict: true }).findings.map((finding) => [finding.line, finding.rule, finding.severity, finding.value]);

const oneRule = (css: string, extra: Partial<OffplumbConfig> = {}) => {
  const path = join(mkdtempSync(join(tmpdir(), 'offplumb-')), 'a.css');
  writeFileSync(path, `.a { ${css} }`);
  return check(configFor('', { styles: [path], ...extra }), { strict: true }).findings;
};

describe('component styles', () => {
  it('finds each kind of drift, where it is', () => {
    expect(found(configFor('broken.css'))).toEqual([
      [2, 'raw-color', 'error', '#334155'],
      [3, 'primitive-color', 'warning', 'var(--color-gray-100)'],
      [4, 'wrong-scale', 'error', 'var(--radius-md)'],
      [4, 'off-scale', 'error', '8px'],
      [5, 'wrong-scale', 'error', 'var(--pf-control-radius)'],
      [7, 'off-scale', 'warning', '999px'],
      [8, 'off-scale', 'error', '14px'],
      [9, 'off-scale', 'warning', '1.51'],
      [10, 'off-scale', 'error', '120ms'],
      [10, 'off-scale', 'error', 'cubic-bezier(0.4, 0, 0.2, 1)'],
      [10, 'off-scale', 'error', '0.3s'],
      [10, 'off-scale', 'warning', 'ease'],
      [13, 'off-scale', 'error', '0 1px 2px rgb(15 23 42 / 0.08)'],
      [14, 'unknown-token', 'error', 'var(--color-semantic-txet)'],
    ]);
  });

  it('passes the fix', () => {
    const report = check(configFor('fixed.css'));
    expect(report.findings).toEqual([]);
    expect(report.stats.styles).toEqual({ checked: 11, errors: 0, warnings: 0, allowed: 0 });
    expect(healthScore(report)).toBe(100);
  });

  it('says nothing about what is not drift', () => {
    expect(found(configFor('quiet.css'))).toEqual([]);
  });

  it('suggests what to use instead', () => {
    const suggestions = Object.fromEntries(
      check(configFor('broken.css'), { strict: true }).findings.map((finding) => [finding.value, finding.suggestions]),
    );
    expect(suggestions['#334155']).toEqual(['--color-semantic-text']);
    expect(suggestions['var(--color-gray-100)']).toEqual(['--color-semantic-surface']);
    expect(suggestions['var(--radius-md)']).toEqual(['--space-2']);
    expect(suggestions['8px']).toEqual(['--space-2']);
    expect(suggestions['999px']).toEqual(['--radius-full']);
    expect(suggestions['1.51']).toEqual(['--line-height-normal']);
    expect(suggestions['var(--color-semantic-txet)']).toEqual(['--color-semantic-text']);
    expect(oneRule('margin: -1rem')).toEqual([]);
  });

  it('knows an icon size from a text size', () => {
    const [both] = oneRule('font-size: 16px');
    expect(both!.suggestions).toEqual(['--font-size-md', '--size-icon-sm']);
    expect(both!.message).toContain('whichever this is');
    expect(oneRule('font-size: 24px')).toEqual([]);
    expect(oneRule('font-size: var(--size-icon-sm)')).toEqual([]);
    expect(oneRule('padding: var(--size-icon-sm)')[0]!.rule).toBe('wrong-scale');
    expect(oneRule('font-size: 13px')[0]!.suggestions).toEqual(['--font-size-sm']);
    expect(oneRule('font-size: 13.9px')[0]!.severity).toBe('warning');
  });

  it('knows a name with a word left out', () => {
    const css = 'line-height: var(--height-normal); color: var(--color-text); gap: var(--spacing-huge)';
    expect(oneRule(css).map((finding) => finding.suggestions)).toEqual([
      ['--line-height-normal'],
      ['--color-semantic-text'],
      [],
    ]);
  });

  it('shows the alias that led to the wrong scale', () => {
    const [finding] = oneRule('gap: var(--pf-control-radius)');
    expect(finding!.message).toContain('radius token (--pf-control-radius → --radius-md)');
  });

  it('leaves a static alias to the theme rule', () => {
    const [finding, ...rest] = oneRule('background: var(--pf-chip-bg)', { include: ['--pf-chip-*'] });
    expect(rest).toEqual([]);
    expect(finding!.rule).toBe('theme-static-color');
    expect(finding!.file).toBe(fixture('tokens.css'));
  });

  it('reads a color however it is written', () => {
    for (const color of ['#334155', '#334155ff', 'rgb(51, 65, 85)', 'rgb(51 65 85)']) {
      const [finding] = oneRule(`color: ${color}`);
      expect(finding!.suggestions, color).toEqual(['--color-semantic-text']);
    }
    expect(oneRule('color: white')[0]!.rule).toBe('raw-color');
    expect(oneRule('background: cornsilk')[0]!.message).toContain('No token has this color');
    expect(oneRule('--local: #334155')[0]!.rule).toBe('raw-color');
    expect(oneRule('--local: red herring')).toEqual([]);
  });

  it('does not take a missing scale for drift', () => {
    expect(oneRule('z-index: 40; letter-spacing: 0.1px')).toEqual([]);
  });

  it('takes a scale named differently from the config', () => {
    expect(oneRule('z-index: 600', { scales: { zIndex: ['--font-weight-*'] } })[0]!.suggestions).toEqual(['--font-weight-semibold']);
    expect(oneRule('padding: 8px', { scales: { space: ['--gutter-*'] } })).toEqual([]);
  });

  it('takes a rem of another size', () => {
    expect(oneRule('padding: 5px', { rem: 10 })[0]!.suggestions).toEqual(['--space-2']);
  });

  it('checks styles when there is only one theme', () => {
    const themes = [{ name: 'light', selector: ':root' }];
    const rules = oneRule('padding: 8px; color: var(--color-gray-100)', { themes }).map((f) => f.rule);
    expect(rules).toEqual(['off-scale']);
  });

  it('leaves the tokens alone', () => {
    const report = check(configFor('tokens.css'));
    expect(report.stats.styles.checked).toBe(0);
  });

  it('checks the styles in a file that defines tokens too', () => {
    expect(found(configFor('one-file.css', { css: [fixture('one-file.css')] }))).toEqual([
      [5, 'raw-color', 'error', '#334155'],
      [23, 'raw-color', 'warning', '#ffffff'],
      [24, 'primitive-color', 'warning', 'var(--color-gray-100)'],
      [25, 'off-scale', 'error', '8px'],
      [29, 'unknown-token', 'error', 'var(--color-txt)'],
    ]);
    expect(found(configFor('one-file-fixed.css', { css: [fixture('one-file-fixed.css')] }))).toEqual([]);
  });

  it('leaves the tokens alone in a file that is imported', () => {
    const folder = mkdtempSync(join(tmpdir(), 'offplumb-'));
    writeFileSync(join(folder, 'theme.css'), "@import './tokens.css';\n.a { color: #123456 }\n");
    writeFileSync(join(folder, 'tokens.css'), ":root { --a: #111111 }\n[data-theme='dark'] { --a: #eeeeee }\n");
    const config = configFor('', { css: [join(folder, 'theme.css')], styles: [folder] });
    expect(found(config)).toEqual([[2, 'raw-color', 'error', '#123456']]);
  });

  it('leaves the tokens alone in code that is not written yet', () => {
    const config = configFor('', { styles: [], css: [fixture('one-file.css')], root: fixture('.') });
    const { findings } = checkCode(config, 'one-file.css', ':root { --x: #111111 }\n.a { color: #111111 }\n');
    expect(findings.map(({ line, rule }) => [line, rule])).toEqual([[2, 'raw-color']]);
  });

  it('never calls a project with an error healthy', () => {
    const path = join(mkdtempSync(join(tmpdir(), 'offplumb-')), 'a.css');
    writeFileSync(path, `${'.a { gap: var(--space-2) }\n'.repeat(500)}.b { padding: var(--radius-md) }\n`);
    expect(healthScore(check(configFor('', { styles: [path] })))).toBe(99);
  });

  it('counts a declaration once, by its worst finding', () => {
    const report = check(configFor('broken.css'), { strict: true });
    expect(report.stats.styles).toEqual({ checked: 11, errors: 7, warnings: 3, allowed: 0 });
    expect(healthScore(report)).toBe(36);
  });
});

describe('exceptions', () => {
  const root = fixture('');
  const left = (allow: OffplumbConfig['allow']) => found(configFor('broken.css', { root, allow })).length;
  const all = left([]);

  it('match every part given', () => {
    const reason = 'Testing';
    expect(left([{ rule: 'off-scale', reason }])).toBe(all - 9);
    expect(left([{ rule: 'off-scale', value: '1.51', reason }])).toBe(all - 1);
    expect(left([{ rule: 'raw-color', value: '1.51', reason }])).toBe(all);
    expect(left([{ file: '*broken.css', reason }])).toBe(0);
    expect(left([{ file: 'elsewhere/*', reason }])).toBe(all);
    expect(left([{ name: '--color-gray-*', reason }])).toBe(all - 1);
  });

  it('count as allowed', () => {
    const report = check(configFor('broken.css', { allow: [{ file: '*', reason: 'All of it' }], root }));
    expect(report.stats.styles).toEqual({ checked: 11, errors: 0, warnings: 0, allowed: 10 });
  });
});

describe('readStyles', () => {
  it('reads css templates and JSX style objects', () => {
    const { declarations, declared, unreadable } = readStyles([fixture('component.tsx')]);
    expect(unreadable).toEqual([]);
    expect(declarations.map(({ line, property, value }) => [line, property, value])).toEqual([
      [8, 'padding', ''],
      [9, 'color', '#222222'],
      [12, 'margin', '8px'],
      [18, 'padding', '8px'],
      [20, 'opacity', '0.5'],
      [22, 'background-color', '#333333'],
      [23, 'line-height', '1.5'],
      [26, 'margin-top', '16px'],
      [27, 'top', 'var(--depth)'],
    ]);
    expect(declared).toContain('--depth');
  });

  it('reads styles in markup, and says what it could not read', () => {
    const { declarations, unreadable } = readStyles([fixture('page.vue')]);
    expect(declarations.map(({ line, property, value }) => [line, property, value])).toEqual([
      [8, 'gap', '1rem'],
      [3, 'padding', '8px'],
      [3, 'color', '#555555'],
    ]);
    expect(unreadable).toEqual([
      { file: fixture('page.vue'), line: 12, reason: 'only plain CSS is read' },
    ]);
  });

  it('reports CSS that will not parse, and keeps going', () => {
    const directory = mkdtempSync(join(tmpdir(), 'offplumb-'));
    writeFileSync(join(directory, 'a.css'), '.a {\n  color: red;\n');
    writeFileSync(join(directory, 'b.css'), '.b { color: red }');
    writeFileSync(join(directory, 'b.spec.tsx'), 'css`.c { color: red }`');
    const { declarations, unreadable } = readStyles([directory]);
    expect(declarations).toHaveLength(1);
    expect(unreadable[0]!.line).toBe(1);
  });

  it('does not take a URL ending in .css` for a css template', () => {
    const directory = mkdtempSync(join(tmpdir(), 'offplumb-'));
    const path = join(directory, 'root.tsx');
    writeFileSync(path, 'const link = `https://cdn.example/github.min.css`;\nconst a = { b: () => {} };\nconst c = css`.c { color: var(--brand) }`;\n');
    const { unreadable, declarations } = readStyles([path]);
    expect(unreadable).toEqual([]);
    expect(declarations.map((declaration) => declaration.value)).toEqual(['var(--brand)']);
    // Nor does a stray template stop the tokens of the file being read.
    writeFileSync(join(directory, 'theme.tsx'), 'const x = css`}`;\nconst t = css`:root { --brand: #123456 }`;\n');
    const config = configFor('', { css: [join(directory, 'theme.tsx')], styles: [path], themes: [{ name: 'light', selector: ':root' }] });
    expect(check(config, { strict: true }).findings).toEqual([]);
  });

  it('refuses a path that is not there', () => {
    expect(() => readStyles(['/nope'])).toThrow(/not found/);
  });
});

describe('scales', () => {
  it.each([
    ['8px', { kind: 'length', amount: 8 }],
    ['0.5rem', { kind: 'length', amount: 8 }],
    ['-.5rem', { kind: 'length', amount: -8 }],
    ['.2s', { kind: 'time', amount: 200 }],
    ['1.5', { kind: 'number', amount: 1.5 }],
    ['2em', undefined],
    ['50%', undefined],
    ['auto', undefined],
  ])('measures %s', (value, expected) => expect(measure(value)).toEqual(expected));

  it.each([
    ['padding-inline-start', ['space']],
    ['row-gap', ['space']],
    ['border-top-left-radius', ['radius']],
    ['border-width', []],
    ['width', []],
  ])('knows what %s takes', (property, expected) => expect(scalesOf(property)).toEqual(expected));
});

describe('loadConfig', () => {
  const write = (config: unknown) => {
    const path = join(mkdtempSync(join(tmpdir(), 'offplumb-')), 'offplumb.config.json');
    writeFileSync(path, JSON.stringify(config));
    return path;
  };
  const css = ['a.css'];

  it('finds styles next to the config', () => {
    const path = write({ css, themes: [{ name: 'light' }], styles: ['src'] });
    const config = loadConfig(path);
    expect(config.styles).toEqual([join(config.root!, 'src')]);
  });

  it('rejects an exception with nothing to match, and one theme with nothing to check', () => {
    expect(() => loadConfig(write({ css, themes: [{ name: 'l' }, { name: 'd' }], allow: [{ reason: 'x' }] }))).toThrow(
      /needs a name, rule, file or value/,
    );
    expect(() => loadConfig(write({ css, themes: [{ name: 'l' }] }))).toThrow(/with one theme/);
  });
});
