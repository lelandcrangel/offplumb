import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { check, Diff, loadConfig, readDiff } from '../src/index.js';

const TOKENS = `:root {
  --space-2: 0.5rem;
  --space-4: 1rem;
  --duration-fast: 120ms;
  --duration-slow: 300ms;
  --gray-100: #f1f5f9;
  --gray-800: #1e293b;
  --surface: var(--gray-100);
}

[data-theme='dark'] {
  --surface: var(--gray-800);
}
`;

const BADGE = `.badge {
  color: #111111;
  background: var(--surface);
  transition:
    opacity 0.3s ease,
    color 120ms ease;
}
`;

const CONFIG = {
  css: ['tokens.css'],
  themes: [
    { name: 'light', selector: ':root' },
    { name: 'dark', selector: "[data-theme='dark']" },
  ],
  styles: ['src'],
};

let repo: string;
const git = (...args: string[]) =>
  execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const write = (path: string, text: string) => {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
};
const commit = (message = 'Change') => {
  git('add', '-A');
  git('commit', '-q', '-m', message);
};
const run = (base = 'main') => check(loadConfig(join(repo, 'offplumb.config.json')), { diff: base });
const found = (base?: string) =>
  run(base).findings.map((finding) => [finding.line, finding.rule, finding.value ?? finding.property]);

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'offplumb-diff-'));
  git('init', '-q', '-b', 'main');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');
  git('config', 'commit.gpgsign', 'false');
  write('tokens.css', TOKENS);
  write('src/badge.css', BADGE);
  write('offplumb.config.json', JSON.stringify(CONFIG));
  commit('Base');
  git('checkout', '-q', '-b', 'work');
});

describe('--diff, on the lines that changed', () => {
  it('reports nothing when nothing changed, and counts what it left out', () => {
    const report = run();
    expect(report.findings).toEqual([]);
    expect(report.diff).toEqual({ base: 'main', elsewhere: 3, untracked: [], files: [] });
  });

  it('reports what a new line adds, and not what was there', () => {
    write('src/badge.css', BADGE.replace('color: #111111;', 'color: #111111;\n  margin: 8px;'));
    expect(found()).toEqual([[3, 'off-scale', '8px']]);
  });

  it('says the same before a commit, staged, and after', () => {
    write('src/badge.css', BADGE.replace('#111111', '#222222'));
    const expected = [[2, 'raw-color', '#222222']];
    expect(found()).toEqual(expected);
    git('add', '-A');
    expect(found()).toEqual(expected);
    commit();
    expect(found()).toEqual(expected);
  });

  it('sees a change inside a declaration that runs over lines', () => {
    write('src/badge.css', BADGE.replace('color 120ms ease', 'color 121ms ease'));
    expect(found()).toEqual([
      [4, 'off-scale', '0.3s'],
      [4, 'off-scale', '121ms'],
    ]);
  });

  it('takes a new file as a whole, committed or not', () => {
    write('src/new.css', '.new { color: #333333 }\n');
    expect(found()).toEqual([[1, 'raw-color', '#333333']]);
    commit();
    expect(found()).toEqual([[1, 'raw-color', '#333333']]);
  });

  it('lists the changed files it covers', () => {
    write('src/new.css', '.new { top: 0 }\n');
    write('README.md', 'Not a style.\n');
    write('src/badge.css', BADGE.replace('#111111', '#222222'));
    const names = run().diff!.files.map((file) => file.split(/[\\/]/).slice(-2).join('/'));
    expect(names).toEqual(['src/badge.css', 'src/new.css']);
  });

  it('does not count reindenting', () => {
    write('src/badge.css', BADGE.replace(/^ {2}/gm, '    '));
    expect(found()).toEqual([]);
  });

  it('does not count renaming or deleting', () => {
    renameSync(join(repo, 'src/badge.css'), join(repo, 'src/chip.css'));
    commit();
    expect(found()).toEqual([]);
    rmSync(join(repo, 'src/chip.css'));
    write('src/empty.css', '');
    expect(found()).toEqual([]);
  });

  it('compares with where the branch started, not with what the base has since', () => {
    git('checkout', '-q', 'main');
    write('src/other.css', '.other { color: #444444 }\n');
    commit();
    git('checkout', '-q', 'work');
    write('src/badge.css', BADGE.replace('#111111', '#222222'));
    commit();
    expect(found()).toEqual([[2, 'raw-color', '#222222']]);
  });

  it('reads paths with spaces, accents and quotes', () => {
    // Windows has no quotes in names.
    const names = ['a b.css', 'é.css', process.platform === 'win32' ? "q'uote.css" : 'q"uote.css'];
    for (const name of names) {
      write(`src/${name}`, '.a { color: #330000 }\n');
    }
    commit();
    for (const name of names) write(`src/${name}`, '.a { color: #000033 }\n');
    expect(found('HEAD').map(([, rule]) => rule)).toEqual(['raw-color', 'raw-color', 'raw-color']);
  });

  it('is not thrown by git settings', () => {
    for (const [key, value] of [
      ['diff.noprefix', 'true'],
      ['diff.mnemonicPrefix', 'true'],
      ['color.ui', 'always'],
      ['core.quotePath', 'true'],
      ['diff.external', 'false'],
      ['diff.relative', 'true'],
    ] as const) {
      git('config', key, value);
    }
    write('src/é.css', '.a { color: #330000 }\n');
    write('src/badge.css', BADGE.replace('#111111', '#222222'));
    git('add', '-A');
    expect(found()).toEqual([
      [2, 'raw-color', '#222222'],
      [1, 'raw-color', '#330000'],
    ]);
  });
});

describe('--diff, on lines that did not change', () => {
  const alias = `.x { width: 1px }\n`;

  beforeEach(() => {
    git('checkout', '-q', 'main');
    write('tokens.css', TOKENS.replace('  --surface: var(--gray-100);', '  --surface: var(--gray-100);\n  --card: var(--surface);'));
    write('src/x.css', alias);
    commit();
    git('checkout', '-q', '-B', 'work');
  });
  const tokens = () =>
    TOKENS.replace('  --surface: var(--gray-100);', '  --surface: var(--gray-100);\n  --card: var(--surface);');

  it('reports an alias whose token lost its dark value', () => {
    write('tokens.css', tokens().replace('  --surface: var(--gray-800);\n', '  --other: 1px;\n'));
    const card = run().findings.find((finding) => finding.property === '--card')!;
    expect(card.rule).toBe('theme-static-color');
    expect(card.because).toEqual(['--surface']);
  });

  it('reports an alias whose token was pointed at a primitive', () => {
    write('tokens.css', tokens().replace('--surface: var(--gray-800)', '--surface: var(--gray-100)'));
    expect(run().findings.find((finding) => finding.property === '--card')!.because).toEqual(['--surface']);
  });

  it('reports a use of a token that was taken out', () => {
    write('src/use.css', '.u { gap: var(--space-2) }\n');
    commit();
    write('tokens.css', tokens().replace('  --space-2: 0.5rem;\n', ''));
    const report = check(loadConfig(join(repo, 'offplumb.config.json')), { diff: 'HEAD' });
    expect(report.findings.map(({ rule, value, because }) => [rule, value, because])).toEqual([
      ['unknown-token', 'var(--space-2)', ['--space-2']],
    ]);
  });

  it('does not count a token that only moved', () => {
    const fixed = '  --fixed: var(--gray-100);\n';
    const base = tokens().replace('  --surface:', `${fixed}  --use: var(--fixed);\n  --surface:`);
    write('tokens.css', base);
    commit();
    const move = (text: string) => {
      write('tokens.css', base.replace(fixed, '').replace('  --space-2', `${text}  --space-2`));
      return found('HEAD').map(([, , name]) => name);
    };
    expect(move(fixed)).toEqual([]);
    // What uses it was the same in both themes before, too.
    expect(move(fixed.replace('100', '800'))).toEqual(['--fixed']);
  });
});

describe('--diff, with token JSON', () => {
  const token = (value: string, dark?: string) =>
    `{\n      "$value": "${value}"${dark ? `,\n      "$extensions": {\n        "dark": "${dark}"\n      }` : ''}\n    }`;
  const json = (entries: Record<string, string>) =>
    `{\n  "c": {\n${Object.entries(entries)
      .map(([name, body]) => `    "${name}": ${body}`)
      .join(',\n')}\n  }\n}\n`;
  const entries = {
    light: token('#ffffff'),
    dark: token('#000000'),
    surface: token('{c.light}', '{c.dark}'),
    text: token('{c.dark}', '{c.light}'),
    card: token('{c.light}'),
  };

  beforeEach(() => {
    git('checkout', '-q', 'main');
    write('tokens.json', json(entries));
    write(
      'offplumb.config.json',
      JSON.stringify({
        tokens: ['tokens.json'],
        themes: [{ name: 'light' }, { name: 'night', valueAt: ['$extensions', 'dark'] }],
      }),
    );
    commit();
    git('checkout', '-q', '-B', 'work');
  });
  const properties = () => run().findings.map((finding) => finding.property);

  it('does not count the comma after the last token', () => {
    write('tokens.json', json({ ...entries, badge: token('{c.light}') }));
    expect(properties()).toEqual(['--c-badge']);
  });

  it('sees a dark value taken out of a token', () => {
    write('tokens.json', json({ ...entries, surface: token('{c.light}'), other: token('{c.light}', '{c.dark}') }));
    expect(properties()).toEqual(['--c-surface']);
  });

  it('does not count a token taken out next to one', () => {
    const { card, ...rest } = entries;
    git('checkout', '-q', 'main');
    write('tokens.json', json({ ...rest, first: card, last: token('{c.light}') }));
    commit();
    git('checkout', '-q', '-B', 'work');
    // The last one goes, and then one from the middle: what stays didn't change.
    write('tokens.json', json({ ...rest, first: card }));
    expect(properties()).toEqual([]);
    write('tokens.json', json({ first: card, ...rest, last: token('{c.light}') }));
    expect(properties()).toEqual([]);
    write('tokens.json', json({ light: rest.light, dark: rest.dark, surface: rest.surface, last: token('{c.light}') }));
    expect(properties()).toEqual([]);
  });
});

describe('--diff, against the tokens as they were', () => {
  it('does not fail a diff for giving a written value a token', () => {
    write('src/y.css', '.y { gap: 12px }\n');
    commit();
    write('tokens.css', TOKENS.replace('0.5rem', '0.75rem'));
    const report = run('HEAD');
    expect(report.findings).toEqual([]);
  });

  it('does not report again what was wrong before', () => {
    write('src/y.css', '.y { color: var(--gray-100) }\n');
    commit();
    write('tokens.css', TOKENS.replace('#f1f5f9', '#f2f5f9'));
    expect(run('HEAD').findings).toEqual([]);
  });

  it('reports a component whose token lost its theme, or its scale', () => {
    write('src/y.css', '.y { color: var(--ink); gap: var(--gap) }\n');
    const base = TOKENS.replace('  --space-2', '  --ink: #111;\n  --gap: var(--space-2);\n  --space-2').replace(
      '  --surface: var(--gray-800);',
      '  --surface: var(--gray-800);\n  --ink: #eee;',
    );
    write('tokens.css', base);
    commit();
    write('tokens.css', base.replace('  --ink: #eee;\n', '').replace('--gap: var(--space-2)', '--gap: var(--duration-fast)'));
    expect(run('HEAD').findings.map(({ rule, because }) => [rule, because])).toEqual([
      ['primitive-color', ['--ink']],
      ['wrong-scale', ['--gap']],
    ]);
  });

  it('reports a use of a property the styles no longer declare, but not one only written about', () => {
    write('src/a.css', '.a { --local: 1px }\n');
    write('src/b.css', '.b { top: var(--local); left: var(--never) }\n');
    write('README.md', 'Set `--never: 1px`.\n');
    commit();
    rmSync(join(repo, 'README.md'));
    rmSync(join(repo, 'src/a.css'));
    expect(run('HEAD').findings.map(({ value, because }) => [value, because])).toEqual([
      ['var(--local)', ['--local']],
    ]);
  });

  it('reads token files that are gone, and folders as they were', () => {
    const config = { ...CONFIG, css: undefined, tokens: ['t'], themes: [{ name: 'l' }, { name: 'n', valueAt: 'n' }] };
    write('offplumb.config.json', JSON.stringify(config));
    write('t/a.json', '{ "g": { "$value": "#fff" }, "b": { "$value": "#000" } }');
    write('t/b.json', '{ "s": { "$value": "{g}", "n": "{b}" }, "card": { "$value": "{s}" } }');
    commit();
    rmSync(join(repo, 't/b.json'));
    write('t/c.json', '{ "s": { "$value": "{g}", "n": "{g}" }, "card": { "$value": "{s}" } }');
    const report = run('HEAD');
    expect(report.diff!.baseUnreadable).toBeUndefined();
    expect(report.findings.map(({ property, because }) => [property, because])).toEqual([
      ['--card', ['--s']],
      ['--s', undefined],
    ]);
  });

  it('follows imports as they were', () => {
    write('more.css', ':root { --card: var(--surface); }\n');
    write('tokens.css', `@import './more.css';\n${TOKENS}`);
    commit();
    write('more.css', ':root { --card: var(--gray-100); }\n');
    expect(run('HEAD').findings.map((finding) => finding.property)).toEqual(['--card']);
  });

  it('says so, and goes by lines, when the old tokens will not load', () => {
    git('checkout', '-q', 'main');
    write('tokens.css', ':root { --a: 1px; }\n');
    commit();
    git('checkout', '-q', '-B', 'work');
    write('tokens.css', TOKENS.replace('  --surface: var(--gray-100);', '  --surface: var(--gray-100);\n  --fixed: var(--gray-100);'));
    const report = run();
    expect(report.diff!.baseUnreadable).toMatch(/"dark" theme declares nothing/);
    expect(report.findings.map((finding) => finding.property)).toContain('--fixed');
  });
});

describe('--diff, when it cannot know', () => {
  it('names files git does not track', () => {
    write('.gitignore', 'dist\n');
    write('dist/tokens.css', TOKENS);
    write('offplumb.config.json', JSON.stringify({ ...CONFIG, css: ['dist/tokens.css'] }));
    const report = run();
    expect(report.diff!.untracked).toEqual([join(repo, 'dist/tokens.css')]);
  });

  it('says what to do about a base it cannot use', () => {
    expect(() => run('nope')).toThrow(/nope isn't a commit or branch here/);
    expect(() => run('--output=x')).toThrow(/isn't a commit or branch here/);
    git('checkout', '-q', '--orphan', 'alone');
    commit();
    expect(() => run('main')).toThrow(/no common commit.*fetch-depth: 0/);
    const outside = mkdtempSync(join(tmpdir(), 'offplumb-none-'));
    expect(() => readDiff(outside, 'main')).toThrow(/needs a git repository/);
  });
});

describe('Diff', () => {
  it('is not thrown by lines that look like headers', () => {
    const root = resolve('/r');
    const diff = new Diff('main', root);
    diff.addPatch(
      ['diff --git a/a.css b/a.css', '--- a/a.css', '+++ b/a.css', '@@ -1 +1,2 @@', '---gone: 1px;', '+++ plus', '+--new: 2px;', ''].join(
        '\n',
      ),
    );
    expect([...diff.removedFrom([root])]).toEqual(['--gone']);
    expect([...diff.removedFrom([join(root, 'other')])]).toEqual([]);
    expect(diff.touches({ file: join(root, 'a.css'), line: 2, endLine: 2 })).toBe(true);
    expect(diff.touches({ file: join(root, 'a.css'), line: 3, endLine: 3 })).toBe(false);
    expect(diff.touches({ file: join(root, 'plus'), line: 1, endLine: 1 })).toBe(false);
  });
});
