// Puts a design system's own CSS in Chrome, turns each theme on as the system says to, and asks
// Chrome what it comes to. Offplumb works that out from the text, so this is the other opinion.
import { chromium } from 'playwright-core';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const THEMES = JSON.parse(readFileSync(join(import.meta.dirname, 'themes.json'), 'utf8'));

export const launch = () => chromium.launch({ channel: 'chrome', headless: true });

/** `.a .b data-c=d` as the attributes of an element. */
function attributes(on) {
  const parts = on.split(' ').filter(Boolean);
  const classes = parts.filter((part) => part.startsWith('.')).map((part) => part.slice(1));
  const others = parts.filter((part) => !part.startsWith('.')).map((part) => part.replace(/=(.*)/, '="$1"'));
  return [classes.length ? `class="${classes.join(' ')}"` : '', ...others].join(' ');
}

const isDark = (theme) => (theme.scheme ? theme.scheme === 'dark' : /dark/i.test(theme.name));

/** A page with a theme on, and nothing in it but the tokens. */
export async function openTheme(browser, system, config, theme) {
  const on = THEMES[system]?.[theme.name];
  if (on === undefined) throw new Error(`themes.json doesn't say how to turn on ${theme.name} in ${system}.`);
  const [base] = config.themes;
  // A theme with files of its own has only those, and the base's under them.
  const sheets = [...(config.css ?? []), ...(base.css ?? []), ...(theme === base ? [] : (theme.css ?? []))];
  const links = sheets.map((path) => `<link rel="stylesheet" href="${pathToFileURL(path)}">`).join('\n');
  // Where nothing turns a theme on, the page's color scheme does.
  const scheme = isDark(theme) ? 'dark' : 'light';
  const style = config.themes.some(({ name }) => THEMES[system][name]) ? '' : `style="color-scheme: ${scheme}"`;
  // Web components set some tokens on themselves, as `:host`.
  const onHost = config.themes.flatMap(({ selector }) => selector ?? []).some((selector) => selector.startsWith(':host'));
  const under = '<div id="under"><div id="probe"></div></div>';
  const body = onHost ? `<div id="host"><template shadowrootmode="open">${links}${under}</template></div>` : under;
  const context = await browser.newContext({ colorScheme: scheme, reducedMotion: 'no-preference', offline: false });
  // The system's files and nothing else: no fonts, no requests.
  await context.route('**/*', (route) => (route.request().url().startsWith('file:') ? route.continue() : route.abort()));
  const page = await context.newPage();
  const folder = mkdtempSync(join(tmpdir(), 'offplumb-page-'));
  const file = join(folder, 'page.html');
  writeFileSync(
    file,
    `<!doctype html><html ${attributes(on)} ${style}><head><meta charset="utf-8">${links}</head><body>${body}</body></html>`,
  );
  await page.goto(pathToFileURL(file).href);
  rmSync(folder, { recursive: true });
  return { page, close: () => context.close() };
}

/**
 * What each color comes to, as sRGB channels, or null where it's no color at all. A color is
 * written as the page would: `var(--x)`, or a literal. `property` is where it's used, since some
 * of Chrome's own colors are colors only in an outline.
 */
export function colors(page, written, property = 'color') {
  return page.evaluate(([list, property]) => {
    const under = (document.getElementById('host')?.shadowRoot ?? document).getElementById('under');
    const probe = (document.getElementById('host')?.shadowRoot ?? document).getElementById('probe');
    // What's left when a value doesn't work out, which no one would choose.
    const nothing = 'rgb(1, 2, 3)';
    under.style.color = nothing;
    const read = (value) => {
      probe.style.color = '';
      probe.style.outlineColor = '';
      probe.style.setProperty(property, value);
      // With no color of its own, an outline has the text's.
      const seen = getComputedStyle(probe).getPropertyValue(property);
      return seen === nothing ? null : seen;
    };
    return list.map((value) => {
      const seen = read(value);
      if (seen === null) return null;
      const text = read(`color(from ${value} srgb r g b / alpha)`) ?? read(`color(from ${seen} srgb r g b / alpha)`);
      const parts = text?.match(/^color\(srgb ([^)]*)\)$/)?.[1].split(/[\s/]+/).map((part) => (part === 'none' ? 0 : parseFloat(part)));
      return parts ? [parts[0], parts[1], parts[2], parts[3] ?? 1] : null;
    });
  }, [written, property]);
}

/** Whether a declaration does anything: a value that doesn't work out is the same as `unset`. */
export function declarations(page, list) {
  return page.evaluate((items) => {
    const probe = (document.getElementById('host')?.shadowRoot ?? document).getElementById('probe');
    const under = (document.getElementById('host')?.shadowRoot ?? document).getElementById('under');
    under.style.cssText = 'color: rgb(1, 2, 3); font-size: 37px; font-weight: 321; line-height: 41px; font-family: nothing';
    const computed = (property, value) => {
      probe.style.cssText = '';
      probe.style.setProperty(property, value);
      if (!probe.style.length) return 'refused';
      return getComputedStyle(probe).getPropertyValue(property);
    };
    const result = items.map(({ property, value }) => ({
      seen: computed(property, value),
      unset: computed(property, 'unset'),
    }));
    under.style.cssText = '';
    probe.style.cssText = '';
    return result;
  }, list);
}

/** Every custom property the page's stylesheets and elements have, as Chrome read them. */
export function customProperties(page, names) {
  return page.evaluate((list) => {
    const style = getComputedStyle(document.getElementById('host') ?? document.documentElement);
    return Object.fromEntries(list.map((name) => [name, style.getPropertyValue(name).trim()]));
  }, names);
}
