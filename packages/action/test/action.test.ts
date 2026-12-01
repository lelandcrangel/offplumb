import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeEach, describe, expect, it } from 'vitest';
import { annotation, cell } from '../src/commands.js';

/** The bundle GitHub runs, so run the build first. `npm test` does. */
const ACTION = fileURLToPath(new URL('../../../action/index.cjs', import.meta.url));

const TOKENS = `:root {
  --space-2: 0.5rem;
  --space-4: 1rem;
  --gray-100: #f1f5f9;
  --surface: var(--gray-100);
}

[data-theme='dark'] {
  --surface: #000000;
}
`;

let repo: string;
let outside: string;

const write = (path: string, text: string) => {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
};
const git = (...args: string[]) =>
  execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const commit = (message = 'Change') => {
  git('add', '-A');
  git('commit', '-q', '--allow-empty', '-m', message);
};

/** Runs the bundle the way a runner does: from nowhere in particular, told by the environment. */
const action = (inputs: Record<string, string> = {}, env: Record<string, string> = {}, event: unknown = {}) => {
  const file = (name: string, text = '') => {
    const path = join(outside, name);
    writeFileSync(path, text);
    return path;
  };
  const files = {
    GITHUB_STEP_SUMMARY: file('summary.md'),
    GITHUB_OUTPUT: file('output'),
    GITHUB_EVENT_PATH: file('event.json', JSON.stringify(event)),
  };
  const given = Object.fromEntries(Object.entries(inputs).map(([name, value]) => [`INPUT_${name.toUpperCase()}`, value]));
  let code = 0;
  let out: string;
  try {
    out = execFileSync(process.execPath, [ACTION], {
      cwd: outside,
      encoding: 'utf8',
      stdio: 'pipe',
      env: { PATH: process.env.PATH!, GITHUB_WORKSPACE: repo, ...files, ...given, ...env },
    });
  } catch (error) {
    code = (error as { status: number }).status;
    out = (error as { stdout: string }).stdout;
  }
  return {
    code,
    out,
    summary: readFileSync(files.GITHUB_STEP_SUMMARY, 'utf8'),
    output: readFileSync(files.GITHUB_OUTPUT, 'utf8'),
  };
};

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'offplumb-action-'));
  outside = mkdtempSync(join(tmpdir(), 'offplumb-runner-'));
  git('init', '-q', '-b', 'main');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');
  git('config', 'commit.gpgsign', 'false');
  write('tokens.css', TOKENS);
  write(
    'offplumb.config.json',
    JSON.stringify({
      css: ['tokens.css'],
      themes: [
        { name: 'light', selector: ':root' },
        { name: 'dark', selector: "[data-theme='dark']" },
      ],
      styles: ['src'],
    }),
  );
  write('src/old.css', '.old { color: #123456 }\n');
  commit('Base');
});

/** A pull request's checkout: the merge GitHub makes of the base and the branch. */
const pullRequest = () => {
  git('checkout', '-q', '-b', 'work');
  write('src/new.css', '.new { gap: var(--spce-2); line-height: 1.3 }\n');
  commit('Work');
  git('checkout', '-q', 'main');
  write('src/other.css', '.other { color: #654321 }\n');
  commit('Someone else');
  git('checkout', '-q', '--detach');
  git('merge', '-q', '--no-ff', '-m', 'Merge', 'work');
  return {
    GITHUB_EVENT_NAME: 'pull_request',
    GITHUB_REF: 'refs/pull/7/merge',
    GITHUB_SHA: git('rev-parse', 'HEAD'),
    GITHUB_BASE_REF: 'main',
  };
};

describe('the action, on a pull request', () => {
  it('reports what the pull request adds, where it is', () => {
    const { code, out, summary, output } = action({}, pullRequest());
    expect(code).toBe(1);
    expect(out).toContain('::error file=src/new.css,line=1,title=Offplumb%3A unknown-token::--spce-2 isn');
    expect(out).not.toContain('old.css');
    expect(out).not.toContain('other.css');
    expect(out).toContain('1 error and 0 warnings in this change. 2 other findings not from it.');
    expect(summary).toContain('### Offplumb');
    expect(summary).toContain('src/new.css:1');
    expect(output).toContain('errors=1\nwarnings=0\nreport<<');
    const json = JSON.parse(output.split('\n')[3]!) as { findings: unknown[] };
    expect(json.findings).toHaveLength(1);
  });

  it('works with two commits of history', () => {
    const env = pullRequest();
    const full = repo;
    git('branch', 'merged');
    repo = join(mkdtempSync(join(tmpdir(), 'offplumb-shallow-')), 'repo');
    execFileSync('git', ['clone', '-q', '--depth', '2', '--branch', 'merged', `file://${full}`, repo], { stdio: 'pipe' });
    const { code, out } = action({}, env);
    expect(code).toBe(1);
    expect(out).toContain('1 error and 0 warnings in this change.');
  });

  it('says what to do with only one', () => {
    const env = pullRequest();
    const full = repo;
    git('branch', 'merged');
    repo = join(mkdtempSync(join(tmpdir(), 'offplumb-shallow-')), 'repo');
    execFileSync('git', ['clone', '-q', '--depth', '1', '--branch', 'merged', `file://${full}`, repo], { stdio: 'pipe' });
    const { code, out } = action({}, env);
    expect(code).toBe(1);
    expect(out).toMatch(/^::error title=Offplumb::The base of this pull request, main, isn't in this checkout.*fetch-depth%3A 2|fetch-depth: 2/);
  });

  it("does not take a branch's own merge for GitHub's", () => {
    const env = pullRequest();
    git('update-ref', 'refs/remotes/origin/main', 'main');
    // Checked out by the head's commit rather than the merge ref's.
    git('checkout', '-q', 'work');
    git('merge', '-q', '--no-ff', '-m', 'Catch up', 'main');
    const { out } = action({}, env);
    expect(out).toContain('1 error and 0 warnings in this change.');
    expect(out).toContain('src/new.css');
  });
});

describe('the action, elsewhere', () => {
  it('compares a push with the commit before it', () => {
    const before = git('rev-parse', 'HEAD');
    write('src/new.css', '.new { gap: var(--spce-2) }\n');
    commit();
    const { out } = action({}, { GITHUB_EVENT_NAME: 'push' }, { before });
    expect(out).toContain('1 error and 0 warnings in this change.');
  });

  it('checks everything when there is nothing to compare with, or when asked', () => {
    const zeros = '0'.repeat(40);
    expect(action({}, {}, { before: zeros }).out).toContain('1 error and 0 warnings. Health');
    expect(action({}, {}, 'not an event').out).toContain('Health');
    expect(action({ base: 'none' }, pullRequest()).out).toContain('3 errors and 0 warnings. Health');
  });

  it('takes a base by name, but not as an option', () => {
    write('src/new.css', '.new { gap: var(--spce-2) }\n');
    commit();
    expect(action({ base: 'HEAD^' }).out).toContain('1 error and 0 warnings in this change.');
    const bad = action({ base: '--output=x' });
    expect(bad.code).toBe(1);
    expect(bad.out).toContain("isn't a commit or branch here");
  });

  it('finds a config in a directory', () => {
    write('app/offplumb.config.json', readFileSync(join(repo, 'offplumb.config.json'), 'utf8'));
    write('app/tokens.css', TOKENS);
    write('app/src/a.css', '.a { gap: 8px }\n');
    commit();
    const { out } = action({ 'working-directory': 'app', base: 'none' });
    expect(out).toContain('file=app/src/a.css,line=1');
  });

  it('decides what fails', () => {
    write('src/old.css', '.old { gap: 8.1px }\n');
    expect(action({ base: 'none' }).code).toBe(0);
    expect(action({ base: 'none', 'fail-on': 'warning' }).code).toBe(1);
    write('src/old.css', '.old { gap: var(--spce-2) }\n');
    expect(action({ base: 'none' }).code).toBe(1);
    const never = action({ base: 'none', 'fail-on': 'never' });
    expect(never.code).toBe(0);
    expect(never.out).toContain('::error file=src/old.css');
    const wrong = action({ 'fail-on': 'sometimes' });
    expect(wrong.code).toBe(1);
    expect(wrong.out).toContain('It can be error, warning or never');
  });

  it('fails with an annotation when the config is missing or broken', () => {
    expect(action({ config: 'nope.json' })).toMatchObject({ code: 1 });
    write('offplumb.config.json', '{');
    expect(action().out).toMatch(/^::error title=Offplumb::/);
  });

  it('stops at what GitHub shows, and puts the rest in the summary', () => {
    write('src/old.css', '.a { gap: var(--spce-2) }\n'.repeat(130));
    const { out, summary } = action({ base: 'none' });
    expect(out.match(/^::error/gm)).toHaveLength(10);
    expect(out).toContain('120 more errors are in the job summary.');
    expect(summary.match(/^\| Error/gm)).toHaveLength(100);
    expect(summary).toContain('And 30 more.');
  });

  it('reads token JSON from the bundle', () => {
    write('tokens.json', '{ "space": { "2": { "$value": "0.5rem" }, "4": { "$value": "1rem" } } }');
    write('offplumb.config.json', JSON.stringify({ tokens: ['tokens.json'], themes: [{ name: 'l' }], styles: ['src'] }));
    write('src/old.css', '.a { gap: 16px }\n');
    expect(action({ base: 'none' }).out).toContain('--space-4');
  });
});

describe('text from the code being checked', () => {
  // Windows has none of these characters in names.
  it.skipIf(process.platform === 'win32')('cannot write a workflow command', () => {
    write('src/old.css', ".a { color: var(--x\n::error::pwned\n::set-output name=a::b) }\n.b { --y: #123456 }\n");
    write('src/a,b:c%0A.css', '.a { gap: 8px }\n');
    const { out } = action({ base: 'none' });
    for (const line of out.trim().split('\n')) {
      expect(line).toMatch(/^(?:::(?:error|warning|notice) (?:file=[^:,\s]*,line=\d+,(?:endLine=\d+,)?)?title=[^:,]*::|\d+ errors? and)/);
    }
    expect(out).toContain('file=src/a%2Cb%3Ac%250A.css');
  });

  it.skipIf(process.platform === 'win32')('cannot write Markdown or HTML into the summary', () => {
    write('src/old.css', '.a { color: var(--x-<img/src=x>) }\n.b { gap: 8px }\n');
    write('src/a|b`c<i>.css', '.a { gap: 8px }\n');
    const { summary } = action({ base: 'none' });
    expect(summary).not.toMatch(/<i>|<img/);
    for (const row of summary.split('\n').filter((line) => line.startsWith('| Error'))) {
      expect(row.match(/(?<!\\)\|/g)).toHaveLength(5);
    }
    expect(cell('[a](b) @me **x** <b>\n|`')).toBe('&#91;a&#93;&#40;b&#41; &#64;me &#42;&#42;x&#42;&#42; &lt;b&gt; &#124;&#96;');
  });

  it('is escaped the way GitHub reads it', () => {
    expect(annotation('error', 'a%b\r\nc', { file: 'x,y:z', line: 2, title: undefined })).toBe(
      '::error file=x%2Cy%3Az,line=2::a%25b%0D%0Ac',
    );
    expect(annotation('notice', 'plain')).toBe('::notice::plain');
  });
});
