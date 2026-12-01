import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

/** The built server, so run the build first. `npm test` does. */
const BIN = fileURLToPath(new URL('../dist/bin.js', import.meta.url));

const TOKENS = `:root {
  --space-2: 0.5rem;
  --space-4: 1rem;
  --radius-md: 0.5rem;
  --gray-100: #f1f5f9;
  --gray-800: #1e293b;
  --surface: var(--gray-100);
  --card: var(--surface);
}

[data-theme='dark'] {
  --surface: var(--gray-800);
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
let client: Client | undefined;

const write = (path: string, text: string) => {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
};
const git = (...args: string[]) =>
  execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

const connect = async (args: string[] = [], cwd = repo) => {
  client = new Client({ name: 'offplumb-tests', version: '0' });
  await client.connect(
    new StdioClientTransport({ command: process.execPath, args: [BIN, ...args], cwd, stderr: 'pipe' }),
  );
  return client;
};

const call = async (name: string, args: Record<string, unknown> = {}, cwd?: string) => {
  const result = await (client ?? (await connect([], cwd))).callTool({ name, arguments: args });
  const [content] = result.content as { type: string; text: string }[];
  return { text: content!.text, isError: result.isError === true };
};

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'offplumb-mcp-'));
  git('init', '-q', '-b', 'main');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');
  git('config', 'commit.gpgsign', 'false');
  write('tokens.css', TOKENS);
  write('offplumb.config.json', JSON.stringify(CONFIG));
  write('src/old.css', '.old { color: #123456 }\n');
  git('add', '-A');
  git('commit', '-q', '-m', 'Base');
});

afterEach(async () => {
  await client?.close();
  client = undefined;
});

describe('the server', () => {
  it('lists its tools, all of them read-only, and says how to use them', async () => {
    const { tools } = await (await connect()).listTools();
    expect(tools.map((tool) => tool.name).sort()).toEqual(['check_changes', 'check_code', 'check_files', 'find_token']);
    expect(tools.every((tool) => tool.annotations?.readOnlyHint && tool.description)).toBe(true);
    expect(client!.getInstructions()).toContain('check_changes');
  });

  it('finds the config from a directory below it, and reads it again each time', async () => {
    expect((await call('check_code', { code: '.a { gap: 8px }' }, join(repo, 'src'))).text).toContain('--space-2');
    write('offplumb.config.json', JSON.stringify({ ...CONFIG, scales: { space: ['--none-*'] } }));
    expect((await call('check_code', { code: '.a { gap: 8px }' })).text).not.toContain('--space-2');
  });

  it('takes a config by name', async () => {
    write('other/offplumb.json', JSON.stringify({ ...CONFIG, css: ['../tokens.css'], styles: ['../src'] }));
    await connect(['--config', 'other/offplumb.json']);
    expect((await call('check_code', { code: '.a { gap: 8px }' })).text).toContain('--space-2');
  });

  it('reports a config it cannot use as an answer, and carries on', async () => {
    write('offplumb.config.json', '{');
    const broken = await call('check_changes');
    expect(broken.isError).toBe(true);
    write('offplumb.config.json', JSON.stringify(CONFIG));
    expect((await call('check_changes')).isError).toBe(false);
    rmSync(join(repo, 'offplumb.config.json'));
    expect((await call('check_changes')).text).toMatch(/No offplumb.config.json in .* or above it/);
  });
});

describe('check_code', () => {
  it('checks code that is not on disk', async () => {
    const { text } = await call('check_code', {
      code: '.badge {\n  background: #f1f5f9;\n  padding: var(--radius-md) 8px;\n}\n',
      path: 'src/badge.css',
    });
    expect(text).toContain('1 error, 2 warnings.');
    expect(text).toContain('warning [raw-color] src/badge.css:2');
    expect(text).toContain('The same color is --surface');
    expect(text).toContain('error [wrong-scale] src/badge.css:3');
    expect(text).toContain('warning [off-scale] src/badge.css:3');
  });

  it('reads the kind of file the path says', async () => {
    const tsx = await call('check_code', { code: 'export const A = () => <i style={{ padding: 8 }} />;', path: 'a.tsx' });
    expect(tsx.text).toContain('padding: 8px');
    const scss = await call('check_code', { code: '', path: 'a.scss' });
    expect(scss.isError).toBe(true);
  });

  it('knows what the rest of the project declares', async () => {
    write('src/local.css', '.l { --local: 1px }\n');
    expect((await call('check_code', { code: '.a { top: var(--local) }' })).text).toContain('No drift');
    expect((await call('check_code', { code: '.a { top: var(--nope) }' })).text).toContain('unknown-token');
  });

  it('says when there was nothing to check, and what it could not read', async () => {
    expect((await call('check_code', { code: '.a { display: flex }' })).text).toContain('nothing to check');
    expect((await call('check_code', { code: '.a { color: red' })).text).toContain('Not read: snippet.css:1');
  });

  it('shows the errors first, and not everything', async () => {
    const code = `${'.b { gap: 8.1px }\n'.repeat(60)}.c { padding: var(--radius-md) }\n`;
    const { text } = await call('check_code', { code });
    expect(text.split('\n\n')[1]).toContain('error [wrong-scale]');
    expect(text).toMatch(/And \d+ more, not shown\./);
  });

  it('refuses an argument of the wrong kind without stopping', async () => {
    expect((await call('check_code', { code: 5 })).isError).toBe(true);
    expect((await call('check_code', { code: '.a { gap: 8px }' })).isError).toBe(false);
  });
});

describe('check_changes', () => {
  it('reports uncommitted work and leaves the rest alone', async () => {
    expect((await call('check_changes')).text).toContain('Nothing the config covers has changed since HEAD.');
    write('src/new.css', '.new { gap: 8px }\n');
    const { text } = await call('check_changes');
    expect(text).toContain('Checked 1 changed file, new ones included: src/new.css.');
    expect(text).toContain('src/new.css:1');
    expect(text).not.toContain('old.css');
    expect(text).toContain('1 other finding not from this change. Leave them alone.');
  });

  it('reports a whole branch', async () => {
    git('checkout', '-q', '-b', 'work');
    write('src/new.css', '.new { gap: 8px }\n');
    git('add', '-A');
    git('commit', '-q', '-m', 'Work');
    expect((await call('check_changes')).text).toContain('No drift');
    expect((await call('check_changes', { base: 'main' })).text).toContain('src/new.css:1');
  });

  it('names the token that broke something elsewhere', async () => {
    write('tokens.css', TOKENS.replace('  --surface: var(--gray-800);', '  --other: 1px;'));
    const { text } = await call('check_changes');
    expect(text).toContain('--card');
    expect(text).toContain("This line didn't change, but this wasn't so before --surface did.");
  });

  it('does not take a base for an option', async () => {
    const { text, isError } = await call('check_changes', { base: '--output=pwned' });
    expect(isError).toBe(true);
    expect(text).toContain("isn't a commit or branch here");
  });
});

describe('check_files', () => {
  it('checks files that did not change', async () => {
    expect((await call('check_files', { paths: ['src/old.css'] })).text).toContain('src/old.css:1');
    expect((await call('check_files', { paths: ['src'] })).text).toContain('1 warning');
    expect((await call('check_files', { paths: ['tokens.css'] })).text).toContain('No drift');
  });

  it('refuses files the config does not cover, or that are not there', async () => {
    for (const path of ['/etc/hosts', '../x.css', 'README.md']) {
      const { text, isError } = await call('check_files', { paths: [path] });
      expect(isError, path).toBe(true);
      expect(text).toContain('Not in the config');
    }
    expect((await call('check_files', { paths: ['src/nope.css'] })).text).toContain('Not there: src/nope.css');
  });
});

describe('find_token', () => {
  it('finds the token for a value, by the property it is for', async () => {
    expect((await call('find_token', { value: '8px', property: 'padding' })).text).toBe('var(--space-2): 0.5rem (space)');
    expect((await call('find_token', { value: '8px', property: 'border-radius' })).text).toBe(
      'var(--radius-md): 0.5rem (radius)',
    );
    expect((await call('find_token', { value: '15px', property: 'gap' })).text).toBe(
      'var(--space-4): 1rem (nearest, not exact: 1px more, space)\n' +
        'Nothing has 15px. Change the design to fit, or give 15px an alias of its own.',
    );
  });

  it('puts the colors that follow the theme first, and marks the ones that do not', async () => {
    const { text } = await call('find_token', { value: 'rgb(241 245 249)', property: 'background' });
    const lines = text.split('\n');
    expect(lines[0]).toBe('var(--surface): light #f1f5f9, dark #1e293b');
    expect(lines.at(-1)).toBe('var(--gray-100): #f1f5f9 (same in every theme)');
  });

  it('puts what is named for the job before what only has the value', async () => {
    write(
      'tokens.css',
      TOKENS.replace(
        '  --card:',
        '  --border-muted: var(--gray-100);\n  --background-disabled: var(--gray-100);\n  --text-link: var(--gray-100);\n  --card:',
      ).replace(
        '  --surface: var(--gray-800);',
        '  --surface: var(--gray-800);\n  --border-muted: #111111;\n  --background-disabled: #222222;\n  --text-link: #333333;',
      ),
    );
    const { text } = await call('find_token', { value: '#f1f5f9', property: 'background' });
    const lines = text.split('\n');
    expect(lines[0]).toContain('var(--surface)');
    expect(lines.find((line) => line.includes('--border-muted'))).toContain('(a border token)');
    expect(lines.find((line) => line.includes('--background-disabled'))).toContain('(for the disabled state)');
    const border = await call('find_token', { value: '#f1f5f9', property: 'border-color' });
    expect(border.text.split('\n')[0]).toContain('--border-muted');
    const code = await call('check_code', { code: '.a { background: #f1f5f9 }' });
    expect(code.text).toContain('--surface');
    expect(code.text).not.toMatch(/--border-muted|--text-link/);
  });

  it('says why nothing was found', async () => {
    const ask = async (args: Record<string, unknown>) => (await call('find_token', args)).text;
    expect(await ask({ value: '#e2e8f0 border-color', property: '' })).toContain("isn't one value");
    expect(await ask({ value: '6px', property: 'height' })).toContain("height doesn't take its value from a scale");
    expect(await ask({ property: 'height' })).toContain("doesn't take its value from a scale");
    expect(await ask({ value: '#abcdef', property: 'color' })).toBe(
      'No token has the value #abcdef for color. Ask for the property alone to see what there is.',
    );
  });

  it('shows only colors for a color', async () => {
    expect((await call('find_token', { property: 'background' })).text).not.toContain('--space');
  });

  it('shows a scale, searches names, and says when nothing fits', async () => {
    expect((await call('find_token', { property: 'gap' })).text.split('\n')).toHaveLength(2);
    expect((await call('find_token', { search: 'GRAY' })).text.split('\n')).toHaveLength(2);
    expect((await call('find_token', { search: '--space-*' })).text.split('\n')).toHaveLength(2);
    expect((await call('find_token', { search: 'space-*' })).text.split('\n')).toHaveLength(2);
    expect((await call('find_token', { search: 'zebra' })).text).toBe("No token's name has zebra in it.");
    expect((await call('find_token', {})).isError).toBe(true);
  });
});

describe('the command', () => {
  const run = (...args: string[]) => {
    try {
      return { out: execFileSync(process.execPath, [BIN, ...args], { encoding: 'utf8', stdio: 'pipe' }), code: 0 };
    } catch (error) {
      return { out: String((error as { stderr: string }).stderr), code: (error as { status: number }).status };
    }
  };

  it('explains itself', () => {
    expect(run('--help').out).toContain('Usage');
    expect(run('--config')).toMatchObject({ code: 2 });
    expect(run('--nope')).toMatchObject({ code: 2 });
  });
});
