// A custom property set to itself, as Tailwind 4's `@theme { --color-text: var(--color-text) }` does to name a
// color whose value comes from elsewhere. Excalimate's stylesheet stopped the check with a stack overflow in the
// thirteenth unseen round, because the contrast rule followed the property into itself without end.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { check } from '../src/index.js';

function project(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'offplumb-loop-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

describe('a custom property that refers to itself', () => {
  it('is a value that can’t be told, not a loop without end', () => {
    const root = project({
      'src/tokens.css': ":root { --bg: #ffffff; --fg: #111111 }\n[data-theme='dark'] { --bg: #111111; --fg: #ffffff }\n",
      'src/app.css': [
        "[data-theme='light'] {\n  --color-text: #1e293b;\n}",
        "[data-theme='dark'] {\n  --color-text: #e2e8f0;\n}",
        '@theme {\n  --color-text: var(--color-text);\n  --color-accent: #6366f1;\n}',
      ].join('\n'),
      'src/switch.css': '.active {\n  background-color: var(--color-accent);\n  color: var(--color-text);\n}\n',
    });
    const config = {
      root,
      css: [join(root, 'src/tokens.css')],
      themes: [
        { name: 'light', selector: ':root' },
        { name: 'dark', selector: "[data-theme='dark']" },
      ],
      styles: [join(root, 'src')],
    };
    expect(() => check(config)).not.toThrow();
  });
});
