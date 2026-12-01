import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { run } from './engine.js';
import { SAMPLES } from './samples.js';

const css = new URL('../../node_modules/@pitchfork-ui/tokens/dist/css/', import.meta.url);
const system = ['variables', 'dark-semantic', 'theme']
  .map((name) => readFileSync(new URL(`${name}.css`, css), 'utf8'))
  .join('\n')
  .replace(/@import[^;]+;/g, '');

const found = (id: string) => {
  const { findings, problem } = run(system, SAMPLES.find((candidate) => candidate.id === id)!.component);
  expect(problem).toBeUndefined();
  return findings.map(({ rule, value }) => `${rule} ${value}`).sort();
};

const COLORS = ['raw-color #2563eb', 'raw-color #999', 'raw-color #bbb', 'raw-color black', 'raw-color white', 'raw-color white'];
const SIZES = ['off-scale 12px', 'off-scale 12px', 'off-scale 18px', 'off-scale 22px', 'off-scale 5px'];
const INVENTED = ['unknown-token var(--color-semantic-primary)'];
const WRONG = ['wrong-scale var(--space-2)'];

// The page has no drive letters, and neither does anywhere but Windows.
test.skipIf(process.platform === 'win32').each([
  ['all', [...COLORS, ...SIZES, ...INVENTED, ...WRONG, 'off-scale 2px']],
  ['colors', COLORS],
  ['sizes', SIZES],
  ['invented', INVENTED],
  ['wrong', WRONG],
  ['fixed', []],
])('the %s sample has the mistakes its story says', (id, findings) => {
  expect(found(id)).toEqual([...findings].sort());
});

test('every sample is covered', () => {
  expect(SAMPLES).toHaveLength(6);
});
