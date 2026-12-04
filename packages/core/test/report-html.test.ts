// The report as a page: what it says, how it's grouped, where its links go, and that nothing from the project can
// put markup in it.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { check } from '../src/index.js';
import { byCause, exceptionFor, reportHtml } from '../src/report-html.js';
import type { AllowEntry, Finding, Report } from '../src/types.js';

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

  it('has a script that parses, since nothing else would say so', () => {
    const html = page([finding({})]);
    const script = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>'));
    expect(() => new Function(script)).not.toThrow();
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

describe("the report page's exceptions", () => {
  // Each group's entry, with a reason, put in the config: the next check has to leave the group out.
  const files = {
    'tokens.css': ":root { --gray-100: #f1f5f9; --text: #111; --badge-bg: var(--gray-100); } [data-theme='dark'] { --text: #eee; }",
    'src/card.css': '.card { color: #334155; border-color: var(--nope); }',
    'src/menu.css': '.menu { color: #334155; }',
    'src/tag.css': '.tag { padding: 13px; }',
  };
  const run = (allow: AllowEntry[] = []) => {
    const root = mkdtempSync(join(tmpdir(), 'offplumb-report-'));
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(dirname(join(root, name)), { recursive: true });
      writeFileSync(join(root, name), text);
    }
    const config = {
      css: [join(root, 'tokens.css')],
      styles: [join(root, 'src')],
      root,
      allow,
      themes: [
        { name: 'light', selector: ':root' },
        { name: 'dark', selector: "[data-theme='dark']" },
      ],
    };
    return { root, report: check(config, { strict: true }) };
  };

  it('leave out the group they were made for, and nothing else', () => {
    const { root, report } = run();
    const groups = byCause(report.findings);
    expect(groups.length).toBeGreaterThan(2);
    for (const one of groups) {
      const entry = { ...exceptionFor(root, one), reason: 'Meant.' };
      const left = run([entry]).report.findings;
      expect(left.length).toBe(report.findings.length - one.length);
    }
  });

  it('name a token by its name, and a style by its value and its one file', () => {
    const { root, report } = run();
    const entries = byCause(report.findings).map((one) => exceptionFor(root, one));
    expect(entries).toContainEqual({ rule: 'theme-static-color', name: '--badge-bg' });
    expect(entries).toContainEqual({ rule: 'unknown-token', value: 'var(--nope)', file: 'src/card.css' });
    // In two files, so it's allowed wherever it's written.
    expect(entries).toContainEqual({ rule: 'raw-color', value: '#334155' });
  });

  it('go on the card, with the tray to copy them from', () => {
    const html = page([finding({ file: '/project/src/a.css' })]);
    expect(html).toContain('data-allow="{&quot;rule&quot;:&quot;raw-color&quot;,&quot;value&quot;:&quot;#334155&quot;,&quot;file&quot;:&quot;src/a.css&quot;}"');
    expect(html).toContain('to paste into <code>"allow": [ ]</code> in <code>offplumb.config.json</code>');
  });
});
