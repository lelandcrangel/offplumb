// Looks at a real page in Chrome, in each theme, and says what can be seen in one and not in another.
//
//   node experiments/pages/check.mjs <url> [--themes <json>] [--out <folder>] [--all] [--json]
//
// A prototype. Themes are turned on by the browser's color scheme, and by attributes or storage where the
// page wants them. What can't be seen in the first theme is left out without --all: it was looked at there.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { clearOver, drawn, hideText, measure, prepare, sample } from './in-page.mjs';

const WIDTH = 1280;
const MAX_HEIGHT = 9000;
const ACT_HEIGHT = 1400;

const linear = (channel) => {
  const part = channel / 255;
  return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
};
const luminance = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
export const contrast = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};
const over = ([r, g, b, a], under, opacity) => [r, g, b].map((part, at) => part * a * opacity + under[at] * (1 - a * opacity));
const hex = (color) => `#${color.slice(0, 3).map((part) => Math.round(part).toString(16).padStart(2, '0')).join('')}`;

export const DEFAULT_THEMES = [
  { name: 'light', scheme: 'light' },
  { name: 'dark', scheme: 'dark' },
];

/** Turns a theme on in an open page. */
async function turnOn(page, theme) {
  await page.emulateMedia({ colorScheme: theme.scheme, reducedMotion: 'reduce' });
  if (theme.html) {
    await page.evaluate(({ attributes = {}, add = [], remove = [], body = false }) => {
      const element = body ? document.body : document.documentElement;
      for (const [name, value] of Object.entries(attributes)) value === null ? element.removeAttribute(name) : element.setAttribute(name, value);
      element.classList.add(...add);
      element.classList.remove(...remove);
    }, theme.html);
  }
  await page.waitForTimeout(700);
}

/** Waits until the page has stopped filling in, on a machine as slow as it is. */
async function settle(page, most = 15_000) {
  const until = Date.now() + most;
  let same = 0;
  for (let before = -1; same < 3 && Date.now() < until; ) {
    const now = await page.evaluate(() => document.getElementsByTagName('*').length + document.body.innerText.length);
    same = now === before ? same + 1 : 0;
    before = now;
    await page.waitForTimeout(300);
  }
}

const nodeOf = async (cdp, index) => {
  const { result } = await cdp.send('Runtime.evaluate', { expression: `window.__offplumb.kept[${index}].element` });
  const { nodeId } = await cdp.send('DOM.requestNode', { objectId: result.objectId });
  return nodeId;
};

/** The rule a property's value comes from, as DevTools would say it. */
async function ruleOf(cdp, sheets, index, property) {
  try {
    const nodeId = await nodeOf(cdp, index);
    const matched = await cdp.send('CSS.getMatchedStylesForNode', { nodeId });
    const names = property === 'background' ? ['background-color', 'background'] : [property];
    const find = (rules) => {
      let best;
      for (const { rule } of rules ?? []) {
        for (const own of rule.style.cssProperties) {
          if (!names.includes(own.name) || own.disabled || own.parsedOk === false || !own.value) continue;
          if (best?.important && !own.important) continue;
          best = { selector: rule.selectorList.text, name: own.name, value: own.value, important: own.important, sheet: rule.styleSheetId, line: (own.range ?? rule.style.range)?.startLine, origin: rule.origin };
        }
      }
      return best;
    };
    const inline = matched.inlineStyle?.cssProperties.find((own) => names.includes(own.name) && own.value && own.range);
    let found = inline ? { selector: 'style attribute', name: inline.name, value: inline.value } : find(matched.matchedCSSRules);
    if (!found && property === 'color') {
      for (const each of matched.inherited ?? []) {
        found = find(each.matchedCSSRules);
        if (found) break;
      }
    }
    if (!found || found.origin === 'user-agent') return undefined;
    const sheet = sheets.get(found.sheet);
    return { ...found, sheet: sheet?.sourceURL, line: found.line === undefined ? undefined : found.line + (sheet?.startLine ?? 0) + 1 };
  } catch {
    return undefined;
  }
}

/** Looks at one page in every theme. `act` is given the open page first, to click on what isn't there until then. */
export async function checkPage(browser, url, { themes = DEFAULT_THEMES, out, wait = 1500, before, act } = {}) {
  // A theme kept in storage is read as the page starts, so each theme gets a page of its own.
  const isFresh = themes.some((theme) => theme.storage);
  const contexts = [];
  const newPage = async () => {
    const context = await browser.newContext({ viewport: { width: WIDTH, height: 1000 }, colorScheme: themes[0].scheme, reducedMotion: 'reduce', deviceScaleFactor: 1 });
    contexts.push(context);
    return [context, await context.newPage()];
  };
  const [, scratch] = await newPage();
  await scratch.goto('about:blank');

  const open = async (theme) => {
    // Storage of its own, so one theme's page doesn't change another's.
    const [context, page] = await newPage();
    const cdp = await context.newCDPSession(page);
    const sheets = new Map();
    cdp.on('CSS.styleSheetAdded', ({ header }) => sheets.set(header.styleSheetId, header));
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    await page.emulateMedia({ colorScheme: theme.scheme, reducedMotion: 'reduce' });
    if (theme.storage) {
      await page.addInitScript((entries) => {
        try {
          for (const [name, value] of Object.entries(entries)) localStorage.setItem(name, value);
        } catch {}
      }, theme.storage);
    }
    await page.goto(url, { waitUntil: 'load', timeout: 45_000 });
    await page.waitForTimeout(wait);
    await settle(page);
    if (before) await page.evaluate(before);
    await turnOn(page, theme);
    // What `act` opens is what's to be looked at. Otherwise whatever is over the page is in the way.
    if (act) {
      await page.setViewportSize({ width: WIDTH, height: ACT_HEIGHT });
      await act(page);
      await settle(page);
    } else {
      await page.keyboard.press('Escape').catch(() => {});
      await page.evaluate(clearOver);
    }
    const { kept, height } = await page.evaluate(prepare, { maxHeight: MAX_HEIGHT });
    if (!act) await page.setViewportSize({ width: WIDTH, height: Math.max(1000, height) });
    await page.waitForTimeout(600);
    await cdp.send('DOM.getDocument', { depth: 0 });
    return { page, cdp, sheets, kept, height: act ? ACT_HEIGHT : height };
  };

  const first = await open(themes[0]);
  const { kept, height } = first;
  const seen = [];
  const actions = [];
  for (const theme of themes) {
    const view = theme === themes[0] || !isFresh ? first : await open(theme);
    const { page, cdp } = view;
    await turnOn(page, theme);
    const size = Math.max(1000, view.height);
    const look = async () => {
      const list = await page.evaluate(measure, { height: size, width: WIDTH });
      const full = (await page.screenshot({ type: 'png' })).toString('base64');
      await page.evaluate(hideText, true);
      const png = (await page.screenshot({ type: 'png' })).toString('base64');
      await page.evaluate(hideText, false);
      const boxes = list.map((each) => (each ? (each.boxes[0] ?? null) : null));
      const behind = await scratch.evaluate(sample, { png, boxes });
      // Just outside a field or a surface, to tell its edge from what's around it.
      const outside = await scratch.evaluate(sample, {
        png,
        boxes: list.map((each) => (each && (each.isField || each.isSurface) && each.box[1] >= 6 ? [each.box[0], each.box[1] - 5, Math.max(4, each.box[2]), 3] : null)),
      });
      const marks = await scratch.evaluate(drawn, { png: full, bare: png, boxes });
      return list.map((each, at) => each && { ...each, behind: behind[at], outside: outside[at], drawn: marks[at] });
    };
    const force = async (on, list) => {
      for (const index of list) {
        const nodeId = await nodeOf(cdp, index).catch(() => undefined);
        if (nodeId) await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: on ? ['hover'] : [] }).catch(() => {});
      }
    };
    const rest = await look();
    // Hover everything that can be, at once: one of each kind.
    if (theme === themes[0]) {
      const kinds = new Set();
      for (const each of rest) {
        if (!each?.isAction) continue;
        const kind = each.path.replace(/#[\w-]+/g, '');
        if (kinds.has(kind) || kinds.size >= 200) continue;
        kinds.add(kind);
        actions.push(each.index);
      }
    }
    // On a page of its own, what's the same thing has the same key.
    const own = new Map(rest.filter(Boolean).map((each) => [each.key, each.index]));
    const places = view === first ? undefined : seen[0].rest.map((each) => (each ? own.get(each.key) : undefined));
    const mine = places ? actions.map((index) => places[index]).filter((index) => index !== undefined) : actions;
    await force(true, mine);
    await page.waitForTimeout(200);
    const hovered = await look();
    await force(false, mine);
    const inOrder = (list) => (places ? places.map((index) => (index === undefined ? null : list[index])) : list);
    const [ground] = await scratch.evaluate(sample, { png: (await page.screenshot({ type: 'png' })).toString('base64'), boxes: [[0, 0, WIDTH, size - 1]] });
    seen.push({ theme, view, rest: inOrder(rest), hovered: inOrder(hovered), ground: ground && hex(ground.color) });
  }
  const viewOf = (theme) => seen.find((each) => each.theme === theme).view;
  const indexIn = (theme, index) => seen.find((each) => each.theme === theme).rest[index]?.index ?? index;

  const findings = [];
  const add = (finding) => findings.push(finding);
  const ratioOf = (each) => {
    if (!each || !each.isOnTop || each.isClipped || !each.behind || each.behind.share < 0.75 || each.opacity < 0.35) return undefined;
    if (each.boxes.length === 0) return undefined;
    // An icon is whatever was drawn, since its shapes may be of several colors.
    if (each.isIcon) return each.drawn ? contrast(each.drawn.color ?? each.behind.color, each.behind.color) : undefined;
    return contrast(over(each.paint, each.behind.color, each.opacity), each.behind.color);
  };
  const isLarge = ({ size, weight }) => size >= 24 || (size >= 18.66 && weight >= 700);

  const compare = (kind, pick) => {
    for (let index = 0; index < kept; index++) {
      const looks = seen.map((each) => ({ theme: each.theme.name, look: pick(each)[index] }));
      const ratios = looks.map(({ theme, look }) => ({ theme, look, ratio: ratioOf(look) }));
      if (ratios.some(({ ratio }) => ratio === undefined)) continue;
      const lost = [...ratios].sort((a, b) => a.ratio - b.ratio)[0];
      const best = [...ratios].sort((a, b) => b.ratio - a.ratio)[0];
      const { isIcon } = lost.look;
      const [enough, floor] = isIcon || isLarge(lost.look) ? [3, 2] : [4.5, 3];
      if (lost.ratio >= floor || best.ratio < enough) continue;
      // What's the same at rest is said once, there.
      if (kind === 'hover') {
        const rest = ratioOf(seen.find(({ theme }) => theme.name === lost.theme).rest[index]);
        if (rest === undefined || Math.abs(rest - lost.ratio) < 0.2) continue;
      }
      // Nothing was drawn where it can be read, so it's not what's seen there.
      if (!best.look.drawn || best.look.drawn.share < 0.004) continue;
      // An icon that's nowhere in one of the themes may not be meant to be.
      if (isIcon && !lost.look.drawn.color && lost.ratio === 1 && best.look.drawn.share < 0.05) continue;
      add({
        isBase: lost.theme === themes[0].name,
        kind: isIcon ? `${kind} icon` : lost.look.isPlaceholder ? `${kind} placeholder` : `${kind} text`,
        index,
        path: lost.look.path,
        text: lost.look.text,
        box: lost.look.box,
        lostIn: lost.theme,
        ratios: Object.fromEntries(ratios.map(({ theme, ratio }) => [theme, Number(ratio.toFixed(2))])),
        colors: Object.fromEntries(ratios.map(({ theme, look }) => [theme, `${hex(look.isIcon ? (look.drawn.color ?? look.behind.color) : over(look.paint, look.behind.color, look.opacity))} on ${hex(look.behind.color)}`])),
      });
    }
  };
  compare('rest', ({ rest }) => rest);
  compare('hover', ({ hovered }) => hovered);

  // A hover that does something in one theme and nothing in another.
  for (const index of actions) {
    const changes = seen.map(({ theme, rest, hovered }) => {
      const [one, two] = [rest[index], hovered[index]];
      if (!one || !two || !one.isOnTop) return undefined;
      const different = Object.keys(one.look).filter((key) => one.look[key] !== two.look[key]);
      const isBehind = one.behind && two.behind && hex(one.behind.color) !== hex(two.behind.color);
      return { theme: theme.name, different, does: different.length > 0 || isBehind };
    });
    if (changes.some((each) => !each)) continue;
    const none = changes.filter(({ does }) => !does);
    if (none.length === 0 || none.length === changes.length) continue;
    const look = seen[0].rest[index];
    add({
      kind: 'hover does nothing',
      index,
      path: look.path,
      text: look.text,
      box: look.box,
      isBase: none.some(({ theme }) => theme === themes[0].name),
      lostIn: none.map(({ theme }) => theme).join(' and '),
      changes: Object.fromEntries(changes.map(({ theme, different }) => [theme, different.join(', ') || 'nothing'])),
    });
  }

  // A field whose edge can be seen in one theme and not in another.
  for (let index = 0; index < kept; index++) {
    const looks = seen.map(({ theme, rest }) => ({ theme: theme.name, look: rest[index] }));
    if (looks.some(({ look }) => !look?.isField || !look.isOnTop || !look.outside || look.outside.share < 0.9)) continue;
    const edges = looks.map(({ theme, look }) => {
      const around = look.outside.color;
      const edge = look.border.width ? contrast(over(look.border.color, around, look.opacity), around) : 1;
      return { theme, look, ratio: Math.max(edge, look.fill[3] ? contrast(over(look.fill, around, look.opacity), around) : 1) };
    });
    const lost = [...edges].sort((a, b) => a.ratio - b.ratio)[0];
    const best = [...edges].sort((a, b) => b.ratio - a.ratio)[0];
    if (lost.ratio >= 1.15 || best.ratio < 1.5) continue;
    add({ kind: 'field edge', isBase: lost.theme === themes[0].name, index, path: lost.look.path, text: lost.look.text, box: lost.look.box, lostIn: lost.theme, ratios: Object.fromEntries(edges.map(({ theme, ratio }) => [theme, Number(ratio.toFixed(2))])) });
  }

  // A surface that's hardly there on a light page, and the same light color on a dark one.
  for (let index = 0; index < kept; index++) {
    const looks = seen.map((each) => ({ theme: each.theme, look: each.rest[index] }));
    if (!looks.every(({ look }) => look?.isSurface && look.isOnTop && look.outside?.share >= 0.9 && look.opacity > 0.9 && look.fill[3] > 0.9)) continue;
    // What's right around it says which is the light one. The page may be dimmed behind a dialog.
    const light = looks.find(({ look }) => luminance(look.outside.color) > 0.6);
    const dark = looks.find(({ look }) => luminance(look.outside.color) < 0.1);
    if (!light || !dark) continue;
    const [one, two] = [light.look, dark.look];
    const [quiet, loud] = [contrast(one.fill, one.outside.color), contrast(two.fill, two.outside.color)];
    if (quiet >= 1.5 || loud < 6 || luminance(two.fill) < luminance(two.outside.color) || contrast(one.fill, two.fill) >= 1.15) continue;
    add({
      kind: 'stuck surface',
      isBase: dark.theme === themes[0],
      index,
      path: two.path,
      text: two.text,
      box: two.box,
      lostIn: dark.theme.name,
      ratios: { [light.theme.name]: Number(quiet.toFixed(2)), [dark.theme.name]: Number(loud.toFixed(2)) },
      colors: { [light.theme.name]: `${hex(one.fill)} on ${hex(one.outside.color)}`, [dark.theme.name]: `${hex(two.fill)} on ${hex(two.outside.color)}` },
    });
  }

  // Where each comes from, and what it looks like.
  const groups = new Map();
  const ruleText = (rule, otherwise) => (rule ? `${rule.selector} { ${rule.name}: ${rule.value} }` : otherwise);
  for (const finding of findings) {
    const theme = themes.find(({ name }) => finding.lostIn.startsWith(name));
    finding.theme = theme;
  }
  for (const theme of themes) {
    const mine = findings.filter((finding) => finding.theme === theme);
    if (mine.length === 0) continue;
    const { page, cdp, sheets } = viewOf(theme);
    await turnOn(page, theme);
    for (const finding of mine.slice(0, 120)) {
      const index = indexIn(theme, finding.index);
      finding.rule = await ruleOf(cdp, sheets, index, 'color');
      finding.surface = await ruleOf(cdp, sheets, index, 'background');
      const from = finding.kind === 'stuck surface' ? ruleText(finding.surface, finding.path) : ruleText(finding.rule, finding.path);
      const key = `${finding.kind} | ${finding.lostIn} | ${from} | ${finding.surface?.value ?? ''}`;
      if (!groups.has(key)) groups.set(key, { ...finding, from, count: 0, others: [] });
      const group = groups.get(key);
      group.count++;
      if (group.others.length < 3) group.others.push(finding.text);
    }
  }
  const list = [...groups.values()];
  if (out) {
    mkdirSync(out, { recursive: true });
    for (const theme of themes) {
      const { page, cdp } = viewOf(theme);
      await turnOn(page, theme);
      for (const [at, finding] of list.entries()) {
        const [x, y, w, h] = seen.find((each) => each.theme === theme).rest[finding.index]?.box ?? finding.box;
        if (finding.kind.startsWith('hover')) {
          const nodeId = await nodeOf(cdp, indexIn(theme, finding.index)).catch(() => undefined);
          if (nodeId) await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['hover'] }).catch(() => {});
        }
        const clip = { x: Math.max(0, x - 60), y: Math.max(0, y - 40), width: Math.min(w + 120, 640), height: Math.min(h + 80, 320) };
        await page.screenshot({ path: join(out, `${at}-${theme.name}.png`), clip }).catch(() => {});
      }
    }
  }
  for (const context of contexts) await context.close();
  const grounds = Object.fromEntries(seen.map(({ theme, ground }) => [theme.name, ground]));
  return { url, grounds, elements: kept, height, checked: seen[0].rest.filter((each) => ratioOf(each) !== undefined).length, findings: list.map(({ theme, ...rest }) => rest) };
}

if (process.argv[1] === import.meta.filename) {
  const args = process.argv.slice(2);
  const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  const themes = option('--themes') ? JSON.parse(readFileSync(option('--themes'), 'utf8')) : undefined;
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const result = await checkPage(browser, args[0], { themes, out: option('--out') });
    if (!args.includes('--all')) result.findings = result.findings.filter(({ isBase }) => !isBase);
    if (new Set(Object.values(result.grounds)).size === 1) console.error('The page looks the same in every theme, so they may not have been turned on. See --themes.');
    if (args.includes('--json')) console.log(JSON.stringify(result, null, 1));
    else {
      for (const finding of result.findings) {
        console.log(`\n${finding.kind}, lost in ${finding.lostIn}${finding.count > 1 ? ` (${finding.count} like it)` : ''}: "${finding.text}"`);
        console.log(`  ${finding.path}`);
        if (finding.colors) console.log(`  ${Object.entries(finding.ratios).map(([theme, ratio]) => `${theme} ${ratio}:1 (${finding.colors[theme]})`).join('   ')}`);
        else console.log(`  ${JSON.stringify(finding.ratios ?? finding.changes)}`);
        console.log(`  ${finding.from}${finding.rule?.sheet ? `  ${finding.rule.sheet}:${finding.rule.line}` : ''}`);
      }
      console.log(`\n${result.findings.length} findings; ${result.checked} of ${result.elements} elements compared.`);
    }
    if (option('--out')) writeFileSync(join(option('--out'), 'result.json'), JSON.stringify(result, null, 1));
  } finally {
    await browser.close();
  }
}
