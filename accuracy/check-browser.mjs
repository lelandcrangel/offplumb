// Asks Chrome about everything Offplumb states as a fact on the test systems: what a token comes
// to in each theme, which are the same in all of them, what a contrast is, which token a literal
// is the value of. Whether any of it is worth fixing is for the answer key, not this.
//
//   node accuracy/check-browser.mjs [system...] [--json file]
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { check, isThemeableColor, loadConfig, loadLayers, ThemeResolver } from '../packages/core/dist/index.js';
import { colors, customProperties, declarations, launch, openTheme } from './browser.mjs';

const CONFIGS = join(import.meta.dirname, '..', 'examples', 'systems');
const args = process.argv.slice(2);
const jsonAt = args.indexOf('--json');
const out = jsonAt === -1 ? undefined : args.splice(jsonAt, 2)[1];
const systems = args.length ? args : readdirSync(CONFIGS).filter((file) => file.endsWith('.json')).map((file) => basename(file, '.json'));
const known = JSON.parse(readFileSync(join(import.meta.dirname, 'known-differences.json'), 'utf8'));

const matches = (text, pattern) => new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '.*')}$`).test(text);

/** Half a step of an 8-bit channel, so rounding isn't a difference. */
const CLOSE = 0.5 / 255 + 0.0005;
const same = (a, b) => (a === null || b === null ? a === b : a.every((channel, at) => Math.abs(channel - b[at]) <= CLOSE));

const linear = (channel) => {
  const clamped = Math.min(1, Math.max(0, channel));
  return clamped <= 0.04045 ? clamped / 12.92 : ((clamped + 0.055) / 1.055) ** 2.4;
};
const luminance = ([red, green, blue]) => 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
const contrast = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};
const show = (color) =>
  color === null ? 'no color' : `rgb(${color.slice(0, 3).map((c) => Math.round(c * 255)).join(' ')}${color[3] < 1 ? ` / ${color[3].toFixed(2)}` : ''})`;

const browser = await launch();
const wrong = [];
/** Tokens with a color's text that isn't a color to Chrome, whichever way it's read. */
const neither = [];
const totals = {};
const tally = (claim, system, key, ok, detail) => {
  const total = (totals[claim] ??= { checked: 0, wrong: 0, known: 0 });
  total.checked++;
  if (ok) return;
  total.wrong++;
  const reason = known.find((entry) => entry.system === system && entry.claims.includes(claim) && matches(key, entry.key));
  if (reason) {
    total.known++;
    reason.met = true;
  }
  wrong.push({ system, claim, key, detail: detail(), why: reason?.why });
};

for (const system of systems) {
  const config = loadConfig(join(CONFIGS, `${system}.json`));
  const layers = loadLayers(config);
  const report = check(config);
  const [base] = config.themes;
  const resolver = new ThemeResolver(layers, base.name);
  const names = [...new Set([...layers.values()].flatMap((layer) => [...layer.keys()]))];
  const themes = config.themes.map(({ name }) => name);

  /** Theme → token → what Chrome makes of it. */
  const seen = new Map();
  const pages = new Map();
  for (const theme of config.themes) {
    const opened = await openTheme(browser, system, config, theme);
    pages.set(theme.name, opened);
    const tokens = names.filter((name) => isThemeableColor(resolver.resolve(name, theme.name).value));
    const values = tokens.map((name) => resolver.resolve(name, theme.name).value);
    const [ours, theirs] = [await colors(opened.page, values), await colors(opened.page, names.map((name) => `var(${name})`))];
    const byName = new Map(names.map((name, at) => [name, theirs[at]]));
    seen.set(theme.name, byName);
    for (const name of names) {
      // A color to Chrome that the rules don't take for one is a token they never look at.
      const color = byName.get(name);
      if (!color || color[3] === 0) continue;
      tally('color is looked at', system, `${theme.name} ${name}`, tokens.includes(name), () => `${resolver.resolve(name, theme.name).value} is ${show(color)} to Chrome.`);
    }
    tokens.forEach((name, at) => {
      if (ours[at] === null && byName.get(name) === null) return void neither.push(`${system} ${theme.name} ${name}: ${values[at]}`);
      tally('token value', system, `${theme.name} ${name}`, same(ours[at], byName.get(name)), () =>
        `Offplumb: ${values[at]} (${show(ours[at])}). Chrome: ${show(byName.get(name))}.`,
      );
    });
  }
  const inTheme = (theme, name) => seen.get(theme).get(name) ?? null;
  const staysPut = (name) => {
    const all = themes.map((theme) => inTheme(theme, name));
    return all[0] !== null && all.every((color) => same(color, all[0]));
  };
  const shown = (name) => themes.map((theme) => `${theme} ${show(inTheme(theme, name))}`).join(', ');
  const page = pages.get(base.name).page;

  // Every color alias that Chrome says is the same in every theme, or isn't, against what the rule said.
  for (const finding of report.findings) {
    const { rule, property, value, message, token, suggestions } = finding;
    const where = `${basename(finding.file)}:${finding.line} ${property}`;
    if (rule === 'theme-static-color') {
      tally('same in every theme', system, property, staysPut(property), () => shown(property));
      const said = message.match(/(?:On|With) (--[\w-]+) its contrast in (.+?) is ([\d.]+):1/);
      if (said) {
        const [, background, theme, ratio] = said;
        const [front, back] = [inTheme(theme, property), inTheme(theme, background)];
        const measured = front && back ? contrast(front, back) : NaN;
        tally('contrast', system, `${property} on ${background}`, Math.abs(measured - Number(ratio)) < 0.06, () =>
          `Offplumb: ${ratio}. Chrome's colors: ${measured.toFixed(2)}.`,
        );
      }
      for (const other of suggestions) {
        const moves = themes.every((theme) => inTheme(theme, other)) && !staysPut(other);
        tally('suggested token follows the theme', system, `${property} ${other}`, moves, () => shown(other));
        tally('suggested token has the value', system, `${property} ${other}`, same(inTheme(base.name, property), inTheme(base.name, other)), () =>
          `${show(inTheme(base.name, property))} and ${show(inTheme(base.name, other))}`,
        );
      }
    } else if (/^(?:raw|primitive)-color$/.test(rule) && message.includes('its contrast in')) {
      const [, partner, theme, ratio] = message.match(/With the (?:text|background) (.+), its contrast in (.+?) is ([\d.]+):1/);
      const [one, two] = await colors(pages.get(theme).page, [value, partner]);
      const measured = one && two ? contrast(one, two) : NaN;
      tally('contrast', system, `${where} ${value} with ${partner}`, Math.abs(measured - Number(ratio)) < 0.06, () =>
        `Offplumb: ${ratio}. Chrome's colors: ${measured.toFixed(2)}.`,
      );
    } else if (rule === 'theme-contrast' && finding.pairedWith.length) {
      for (const [theme, ratio] of Object.entries(finding.values)) {
        const [one, two] = await colors(pages.get(theme).page, finding.pairedWith);
        // A component's own properties aren't set on the page this asks on.
        if (!one || !two) continue;
        tally('contrast', system, `${where} in ${theme}`, Math.abs(contrast(one, two) - parseFloat(ratio)) < 0.06, () =>
          `Offplumb: ${ratio} for ${finding.pairedWith.join(' on ')}. Chrome's colors: ${contrast(one, two).toFixed(2)}.`,
        );
      }
    } else if (rule === 'invalid-color' && /^\w+\(/.test(value) && value.endsWith(')')) {
      const [color] = await colors(page, [value]);
      tally('not a color', system, where, color === null, () => `${value} is ${show(color)}`);
    } else if (rule === 'stale-twin') {
      const [channels, color] = await colors(page, [`rgb(${finding.values[base.name]})`, `var(${finding.pairedWith[0]})`]);
      if (channels && color) tally('twin is another color', system, property, !same(channels, color), () => `${show(channels)} and ${show(color)}`);
    } else if (rule === 'theme-collapse') {
      const [under] = finding.pairedWith;
      const lost = themes.slice(1).filter((theme) => same(inTheme(theme, property), inTheme(theme, under)));
      tally('collapses', system, property, lost.length > 0 && !same(inTheme(base.name, property), inTheme(base.name, under)), () =>
        `${shown(property)}; ${under}: ${shown(under)}`,
      );
    } else if (rule === 'primitive-color') {
      tally('primitive stays put', system, `${where} ${token}`, staysPut(token), () => shown(token));
    } else if (rule === 'raw-color') {
      const [literal] = await colors(page, [finding.value], finding.property.startsWith('outline') ? 'outline-color' : 'color');
      tally('raw color is a color', system, `${where} ${finding.value}`, literal !== null, () => finding.value);
      for (const other of suggestions) {
        tally('token has the raw color', system, `${where} ${finding.value} ${other}`, same(literal, inTheme(base.name, other)), () =>
          `${finding.value} and ${show(inTheme(base.name, other))}`,
        );
      }
    } else if ((rule === 'off-scale' && finding.severity === 'error') || rule === 'wrong-scale') {
      if (property.startsWith('--') || suggestions.length === 0) continue;
      const negative = finding.value.startsWith('-') && property !== 'z-index';
      const list = [
        { property, value: finding.value },
        ...suggestions.map((name) => ({ property, value: negative ? `calc(-1 * var(${name}))` : `var(${name})` })),
      ];
      const [literal, ...others] = await declarations(page, list);
      others.forEach((other, at) =>
        tally('token has the value', system, `${where} ${finding.value} ${suggestions[at]}`, other.seen === literal.seen, () =>
          `${finding.value} is ${literal.seen}, var(${suggestions[at]}) is ${other.seen}`,
        ),
      );
    } else if (rule === 'unknown-token') {
      const [set] = Object.values(await customProperties(page, [token]));
      tally('token is missing', system, `${where} ${token}`, set === '', () => `Chrome has ${set} for it`);
    }
  }
  for (const { close } of pages.values()) await close();
}
await browser.close();

console.table(totals);
for (const token of neither) console.log(`Not a color to either: ${token}`);
const fresh = wrong.filter(({ why }) => !why);
for (const { system, claim, key, detail } of fresh.slice(0, out ? 0 : 60)) console.log(`${system}: ${claim}: ${key}\n    ${detail}`);
if (out) writeFileSync(out, JSON.stringify({ totals, wrong, neither }, null, 1));
const gone = known.filter((entry) => systems.includes(entry.system) && !entry.met);
for (const { system, claims, key } of gone) console.log(`Fixed, so take it out of known-differences.json: ${system}: ${claims.join(', ')}: ${key}`);
console.log(`${fresh.length} new, ${wrong.length - fresh.length} known`);
process.exitCode = fresh.length || gone.length ? 1 : 0;
