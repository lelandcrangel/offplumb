// Checks the checker on a page with known mistakes in it.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { checkPage } from './check.mjs';

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const { findings, grounds } = await checkPage(browser, pathToFileURL(join(import.meta.dirname, 'known.html')).href, { wait: 300 });
await browser.close();

assert.deepEqual(grounds, { light: '#ffffff', dark: '#111111' });
const said = findings.map(({ kind, lostIn, path }) => `${kind}, ${lostIn}: ${path.match(/#([\w-]+)[^#]*$/)?.[1]}`).sort();
assert.deepEqual(said, [
  'hover does nothing, dark: row',
  'hover does nothing, light: hov',
  'hover text, dark: hov',
  'rest icon, dark: icon',
  'rest text, dark: blue',
  'rest text, dark: btn',
  'rest text, dark: card',
  'rest text, dark: onlay',
  'rest text, dark: row',
  'rest text, dark: shadow',
  'stuck surface, dark: card',
  'stuck surface, dark: emoji',
  'stuck surface, dark: overlay',
  'stuck surface, dark: tag',
]);
// And where each comes from.
const rule = (id) => findings.find(({ path, kind }) => path.includes(`#${id}`) && kind === 'rest text').from;
assert.equal(rule('btn'), '.btn { color: var(--on) }');
console.log(`${said.length} found, and nothing else.`);
