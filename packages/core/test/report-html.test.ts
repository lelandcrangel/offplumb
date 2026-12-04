// The report as a page: what it says, how it's grouped, where its links go, and that nothing from the project can
// put markup in it.
import { describe, expect, it } from 'vitest';
import { reportHtml } from '../src/report-html.js';
import type { Finding, Report } from '../src/types.js';

const finding = (fields: Partial<Finding>): Finding => ({
  rule: 'raw-color',
  severity: 'error',
  property: 'color',
  value: '#334155',
  message: 'A color written by hand.',
  file: '/project/src/card.css',
  line: 3,
  endLine: 3,
  values: {},
  chain: [],
  suggestions: [],
  pairedWith: [],
  restated: [],
  ...fields,
});

const report = (findings: Finding[], fields: Partial<Report> = {}): Report => ({
  findings,
  stats: { checked: 0, themeAware: 0, consistent: 0, restated: 0, allowed: 0, styles: { checked: 10, errors: findings.filter(({ severity }) => severity === 'error').length, warnings: 0, allowed: 1 } },
  unreadable: [],
  ...fields,
});

const page = (findings: Finding[], fields: Partial<Report> = {}) => reportHtml(report(findings, fields), { root: '/project', version: '9.9.9', date: 'Dec 4, 2026' });

describe('the report page', () => {
  it('says how many problems, and the health, at the top', () => {
    const html = page([finding({}), finding({ severity: 'warning', rule: 'off-scale', property: 'padding', value: '13px' })]);
    expect(html).toContain('<title>1 problem · project · Offplumb</title>');
    expect(html).toContain('<h1>1 problem</h1>');
    expect(html).toContain('<dt>Health</dt><dd>90<span>/100</span></dd>');
    expect(html).toContain('10 style declarations checked · 1 allowed');
    expect(html).toContain('Offplumb 9.9.9');
  });

  it('puts findings with one cause together, with every place', () => {
    const places = Array.from({ length: 8 }, (_, index) => finding({ cause: 'the same', line: index + 1 }));
    const html = page(places);
    expect(html.match(/<article/g)).toHaveLength(1);
    expect(html).toContain('×8');
    expect(html).toContain('2 more places');
    expect(html).toContain('src/card.css<span class="line">:8</span>');
  });

  it('links each place to the editor, at its line', () => {
    expect(page([finding({ file: '/project/src/a b.css', line: 12, endLine: 14 })])).toContain(
      'href="vscode://file/project/src/a%20b.css:12" data-path="/project/src/a b.css" data-line="12">src/a b.css<span class="line">:12–14</span>',
    );
  });

  it("shows each theme's value, the tokens to use, and links the rule", () => {
    const html = page([finding({ values: { light: '#334155', dark: '#334155' }, suggestions: ['--text-muted'] })]);
    expect(html).toContain('<span class="theme">dark</span> <code>#334155</code>');
    expect(html).toContain('data-color="#334155"');
    expect(html).toContain('data-copy="var(--text-muted)"');
    expect(html).toContain('href="https://offplumb.com/docs/rules/#raw-color"');
  });

  it('escapes everything that comes from the project', () => {
    const html = page([
      finding({ value: '</style><script>alert(1)</script>', message: '<b>"quoted"</b>', file: '/project/src/<x>.css', values: { light: 'url("x")' } }),
    ]);
    expect(html).not.toContain('<script>alert');
    expect(html).not.toContain('<b>');
    expect(html).toContain('&lt;/style&gt;&lt;script&gt;');
    expect(html).toContain('&lt;x&gt;.css');
    expect(html).toContain('data-color="url(&quot;x&quot;)"');
    expect(html.match(/<script>/g)).toHaveLength(1);
  });

  it('says so when nothing is wrong, and opens the warnings', () => {
    const html = page([finding({ severity: 'warning' })]);
    expect(html).toContain('<h1>Plumb</h1>');
    expect(html).toContain('No problems.');
    expect(html).toContain('<details class="list warnings-list" id="warnings" open>');
  });

  it('says what a diff left out, and what may or may not be meant', () => {
    const html = page([], { diff: { base: 'origin/main', elsewhere: 4, files: [], untracked: ['/project/new.css'] }, maybes: 2 });
    expect(html).toContain('Only what changed since <code>origin/main</code>. 4 more findings not from this change.');
    expect(html).toContain("git doesn't track <code>new.css</code>");
    expect(html).toContain('2 colors may or may not be meant');
    expect(html).not.toContain('id="search"');
  });
});

describe('the report page, for files outside where it ran', () => {
  it('shows them from the folder they share', () => {
    const html = reportHtml(report([finding({ file: '/elsewhere/app/src/a.css' }), finding({ file: '/elsewhere/app/lib/b.css', rule: 'off-scale' })]), { root: '/project' });
    expect(html).toContain('>src/a.css<span class="line">');
    expect(html).toContain('>lib/b.css<span class="line">');
  });
});
