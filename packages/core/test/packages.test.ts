import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { check } from '../src/index.js';
import { setByPackages } from '../src/packages.js';

/** A project on disk, from paths and their text. */
function project(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'offplumb-packages-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

const INSTALLED = {
  'package.json': JSON.stringify({ dependencies: { toasts: '^1.0.0' } }),
  // A library that sets one name as it runs, and whose own dependency declares another in its stylesheet.
  'node_modules/toasts/package.json': JSON.stringify({ version: '1.0.0', dependencies: { 'toasts-css': '^1.0.0' } }),
  'node_modules/toasts/dist/index.js': "el.style.setProperty('--toast-swipe-x', `${x}px`); el.style.width = 'var(--toast-width)';",
  'node_modules/toasts-css/package.json': JSON.stringify({ version: '1.0.0' }),
  'node_modules/toasts-css/toasts.css': '.toast { --toast-radius: 8px; border-radius: var(--toast-radius) }',
  // Installed, but nothing the project uses depends on it.
  'node_modules/stray/package.json': JSON.stringify({ version: '1.0.0' }),
  'node_modules/stray/stray.css': ':root { --color-txt: red }',
  'src/tokens.css': ':root { --color-text: #111; --space-2: 8px }',
};

describe('names set by packages', () => {
  it("finds what a package the project depends on sets, and nothing it only reads", () => {
    const root = project(INSTALLED);
    const found = setByPackages(root, ['--toast-swipe-x', '--toast-radius', '--toast-width', '--color-txt']);
    expect([...found].sort()).toEqual(['--toast-radius', '--toast-swipe-x']);
    // The second time, it's remembered.
    expect([...setByPackages(root, ['--toast-swipe-x', '--toast-width'])]).toEqual(['--toast-swipe-x']);
  });

  it("reads the names an Astro component's define:vars sets", () => {
    const root = project({
      'package.json': JSON.stringify({ dependencies: { docs: '^1.0.0' } }),
      'node_modules/docs/package.json': JSON.stringify({ version: '1.0.0' }),
      'node_modules/docs/components/List.astro': "<style define:vars={{ depth, 'icon-size': size }}>a { padding: calc(var(--depth) * 1rem) }</style>",
    });
    expect([...setByPackages(root, ['--depth', '--icon-size', '--size'])].sort()).toEqual(['--depth', '--icon-size']);
  });

  it('finds a name a package puts together from a start and a key of its own', () => {
    // As @labstack/ui sets its surfaces: `--labstack-${key}` over an object of them.
    const root = project({
      'package.json': JSON.stringify({ dependencies: { kit: '^1.0.0' } }),
      'node_modules/kit/package.json': JSON.stringify({ version: '1.0.0' }),
      'node_modules/kit/index.js':
        'const v = { raised: a, "control-border": b }; const vars = Object.fromEntries(Object.entries(v).map(([e, t]) => [`--kit-${e}`, t])); x.style.border = "var(--kit-outline)";',
    });
    expect([...setByPackages(root, ['--kit-raised', '--kit-control-border', '--kit-outline', '--kit-control'])].sort()).toEqual([
      '--kit-control-border',
      '--kit-raised',
    ]);
  });

  it("looks in each app's packages where the project has no package.json at the top", () => {
    const root = project(Object.fromEntries(Object.entries(INSTALLED).map(([path, text]) => [`ui/host/${path}`, text])));
    expect([...setByPackages(root, ['--toast-swipe-x'])]).toEqual([]);
    expect([...setByPackages(root, ['--toast-swipe-x'], ['ui/host/src'])]).toEqual(['--toast-swipe-x']);
  });

  it("doesn't call a name a package sets unknown, unless it's a token mistyped", () => {
    const root = project({
      ...INSTALLED,
      'node_modules/toasts-css/toasts.css': '.toast { --toast-radius: 8px; --color-tex: blue }',
      'src/app.css':
        '.a { transform: translateX(var(--toast-swipe-x)); border-radius: var(--toast-radius); width: var(--toast-width) }\n' +
        '.b { color: var(--color-tex); padding: var(--color-txt) }',
    });
    const { findings } = check({
      root,
      css: [join(root, 'src/tokens.css')],
      themes: [{ name: 'light', selector: ':root' }],
      styles: [join(root, 'src/app.css')],
    });
    expect(findings.filter(({ rule }) => rule === 'unknown-token').map(({ value }) => value)).toEqual([
      'var(--toast-width)',
      'var(--color-tex)',
      'var(--color-txt)',
    ]);
  });
});
