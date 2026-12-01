import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { run } from './engine.js';
import { SAMPLES } from './samples.js';

const css = new URL('../../node_modules/@pitchfork-ui/tokens/dist/css/', import.meta.url);
const system = ['variables', 'dark-semantic', 'theme']
  .map((name) => readFileSync(new URL(`${name}.css`, css), 'utf8'))
  .join('\n')
  .replace(/@import[^;]+;/g, '');

// The page has no drive letters, and neither does anywhere but Windows.
test.skipIf(process.platform === 'win32').each([
  ['badge', ['theme-static-color', 'theme-static-color']],
  ['tint', ['theme-static-color']],
  ['track', ['theme-collapse']],
  ['invented', ['unknown-token']],
  ['scale', ['wrong-scale', 'off-scale']],
  ['fixed', []],
])('the %s sample has the mistakes its story says', (id, rules) => {
  const sample = SAMPLES.find((candidate) => candidate.id === id)!;
  const { findings, problem } = run(system, sample.theme, sample.component);
  expect(problem).toBeUndefined();
  expect(findings.map((finding) => finding.rule)).toEqual(rules);
});

test('every sample is covered', () => {
  expect(SAMPLES).toHaveLength(6);
});
