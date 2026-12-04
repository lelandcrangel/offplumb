// The report as one HTML page: written next to the project, opened from disk, and complete without a network. It
// draws what the text report says, grouped the same way, with each theme's value as a swatch and every place as a
// link that opens the file in an editor. Everything taken from the project is escaped; colors are only painted
// after the browser has said they are colors.
import { basename, dirname, isAbsolute, relative, sep } from 'node:path';
import { healthScore } from './check.js';
import type { AllowEntry, Finding, Report } from './types.js';

export interface HtmlOptions {
  /** Where paths are shown from: the folder the command ran in. Files outside it are shown from the folder they share. */
  root: string;
  /** The project's name, for the title. The root's folder name by default. */
  project?: string;
  /** Offplumb's version, said at the foot of the page. */
  version?: string;
  /** When it was checked, as it should read. */
  date?: string;
  /** The config's directory, which `allow`'s file paths start from. The root by default. */
  configRoot?: string;
  /** The config's path as the reader knows it, for saying where exceptions go. */
  config?: string;
}

/**
 * The `allow` entry, without its reason, that leaves out every finding of a group, written the way the rules
 * compare one: a token by its name, a style by its value, and by its file when the group is all in one.
 */
export function exceptionFor(configRoot: string, findings: Finding[]): Omit<AllowEntry, 'reason'> {
  const [{ rule, property, value }] = findings as [Finding, ...Finding[]];
  if (value === undefined) return { rule, name: property };
  const files = [...new Set(findings.map(({ file }) => relative(configRoot, file).split(sep).join('/')))];
  return files.length === 1 ? { rule, value, file: files[0] } : { rule, value };
}

/** Findings with one cause, together, in the order they come. */
export function byCause(findings: Finding[]): [Finding, ...Finding[]][] {
  const groups = new Map<unknown, [Finding, ...Finding[]]>();
  for (const finding of findings) {
    const key = finding.cause === undefined || finding.because ? finding : `${finding.severity} ${finding.cause}`;
    const group = groups.get(key);
    if (group) group.push(finding);
    else groups.set(key, [finding]);
  }
  return [...groups.values()];
}

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (text: string) => text.replace(/[&<>"']/g, (char) => ESCAPES[char]!);

/** How many places a group shows before the rest are folded away. */
const SHOWN = 6;

const plural = (count: number, noun: string, many = `${noun}s`) => `${count} ${count === 1 ? noun : many}`;

/** A file as the page shows it: from the root when it's inside, whole when it isn't. */
function shown(root: string, file: string): string {
  const path = relative(root, file);
  return (path.startsWith('..') || isAbsolute(path) ? file : path).split(sep).join('/');
}

/** The link an editor opens, for the editor the page starts with. The page's own script changes it. */
function editorLink(file: string, line: number): string {
  const path = file.split(sep).join('/');
  return `vscode://file${path.startsWith('/') ? '' : '/'}${encodeURI(path)}:${line}`;
}

function place(root: string, finding: Finding): string {
  const file = shown(root, finding.file);
  const lines = finding.endLine > finding.line ? `${finding.line}–${finding.endLine}` : `${finding.line}`;
  return (
    `<li data-file="${escape(file)}"><a class="place" href="${escape(editorLink(finding.file, finding.line))}" ` +
    `data-path="${escape(finding.file)}" data-line="${finding.line}">${escape(file)}<span class="line">:${lines}</span></a></li>`
  );
}

/** Each theme's value, as a swatch the script paints once the browser has said it's a color. */
function values(finding: Finding): string {
  const entries = Object.entries(finding.values).filter(([, value]) => value);
  if (!entries.length) return '';
  const chips = entries.map(
    ([theme, value]) =>
      `<span class="value"><span class="swatch" data-color="${escape(value)}" aria-hidden="true"></span>` +
      `<span class="theme">${escape(theme)}</span> <code>${escape(value)}</code></span>`,
  );
  return `<div class="values">${chips.join('')}</div>`;
}

function tokens(label: string, names: string[], copy: boolean): string {
  if (!names.length) return '';
  const items = names.map((name) => {
    const written = name.startsWith('--') ? `var(${name})` : name;
    return copy
      ? `<button type="button" class="token" data-copy="${escape(written)}" title="Copy ${escape(written)}"><code>${escape(name)}</code></button>`
      : `<code class="token">${escape(name)}</code>`;
  });
  return `<p class="tokens"><span class="label">${label}</span> ${items.join(copy ? ' ' : ' <span class="arrow">→</span> ')}</p>`;
}

function group(root: string, configRoot: string, [finding, ...others]: [Finding, ...Finding[]]): string {
  const all = [finding, ...others];
  const files = [...new Set(all.map(({ file }) => shown(root, file)))];
  const what = finding.value === undefined ? finding.property : `${finding.property}: ${finding.value}`;
  const search = [what, finding.rule, finding.message, ...files, ...finding.suggestions, ...Object.values(finding.values)].join(' ').toLowerCase();
  const places = all.map((one) => place(root, one));
  const more = places.length - SHOWN;
  const because = finding.because
    ? `<p class="because">This line didn't change, but this wasn't so before ${escape(finding.because.join(', ') || 'a token it rests on')} did.</p>`
    : '';
  return [
    `<article class="finding" data-severity="${finding.severity}" data-count="${all.length}" data-rule="${escape(finding.rule)}" data-files="${escape(files.join('\n'))}" data-search="${escape(search)}">`,
    '<header>',
    `<span class="mark" title="${finding.severity === 'error' ? 'Problem' : 'Warning'}">${finding.severity === 'error' ? '✖' : '⚠'}</span>`,
    `<h3>${finding.value === undefined ? '' : `<span class="swatch" data-color="${escape(finding.value)}" aria-hidden="true"></span>`}<code>${escape(what)}</code></h3>`,
    others.length ? `<span class="times" title="${plural(all.length, 'place')}">×${all.length}</span>` : '',
    `<a class="rule" href="https://offplumb.com/docs/rules/#${encodeURIComponent(finding.rule)}" target="_blank" rel="noopener">${escape(finding.rule)}</a>`,
    '</header>',
    values(finding),
    `<p class="message">${escape(finding.message)}</p>`,
    because,
    tokens('Use', finding.suggestions, true),
    finding.chain.length > 1 ? tokens('Resolves through', finding.chain, false) : '',
    tokens('Drawn with', finding.pairedWith, false),
    tokens('Set again, to the same thing, in', finding.restated, false),
    `<ol class="places">${places.slice(0, SHOWN).join('')}</ol>`,
    more > 0 ? `<details class="more"><summary>${plural(more, 'more place')}</summary><ol class="places">${places.slice(SHOWN).join('')}</ol></details>` : '',
    `<div class="allow" data-allow="${escape(JSON.stringify(exceptionFor(configRoot, all)))}">`,
    '<button type="button" class="allow-open">Not a problem</button>',
    '<form class="allow-form" hidden><label>Why it\'s meant <input name="reason" required autocomplete="off" placeholder="It overshoots, and no easing token does"></label>',
    '<button type="submit">Allow it</button> <button type="button" class="allow-cancel">Cancel</button></form>',
    '<p class="allow-done" hidden><span class="label">Allowed</span> <span class="allow-reason"></span> <button type="button" class="allow-undo">Undo</button></p>',
    '</div>',
    '</article>',
  ].join('');
}

/** How far the wall leans from the plumb line, in degrees: none at 100. */
const lean = (health: number) => Math.round(Math.min(16, (100 - health) * 0.32) * 10) / 10;

/** A plumb line hanging straight, beside a wall that leans as far as the project is off. */
function figure(health: number): string {
  return (
    `<svg class="plumb" viewBox="0 0 120 170" role="img" aria-label="A wall ${lean(health) ? `${lean(health)} degrees out of plumb` : 'standing plumb'}" style="--lean: ${lean(health)}deg">` +
    '<rect class="wall" x="18" y="14" width="26" height="150" />' +
    '<line class="string" x1="84" y1="4" x2="84" y2="138" />' +
    '<path class="bob" d="M76 138 h16 l-8 22 z" />' +
    '<line class="ground" x1="4" y1="164" x2="116" y2="164" />' +
    '</svg>'
  );
}

/** The folder every file is in: the root when they're all inside it, else the deepest folder they share. */
function sharedFolder(root: string, files: string[]): string {
  if (files.every((file) => !relative(root, file).startsWith('..') && !isAbsolute(relative(root, file)))) return root;
  let shared = dirname(files[0]!);
  while (!files.every((file) => !relative(shared, file).startsWith('..') && !isAbsolute(relative(shared, file)))) {
    const up = dirname(shared);
    if (up === shared) return root;
    shared = up;
  }
  return shared;
}

export function reportHtml(report: Report, options: HtmlOptions): string {
  const root = sharedFolder(options.root, [...report.findings.map(({ file }) => file), ...report.unreadable.map(({ file }) => file)]);
  const project = options.project ?? basename(options.root);
  const configRoot = options.configRoot ?? options.root;
  const config = options.config ?? 'offplumb.config.json';
  const errors = report.findings.filter((finding) => finding.severity === 'error');
  const warnings = report.findings.filter((finding) => finding.severity === 'warning');
  const errorGroups = byCause(errors);
  const warningGroups = byCause(warnings);
  const health = healthScore(report);
  const { checked, themeAware, styles } = report.stats;
  const allowed = report.stats.allowed + styles.allowed;

  const rules = new Map<string, number>();
  for (const { rule } of report.findings) rules.set(rule, (rules.get(rule) ?? 0) + 1);
  const files = new Map<string, number>();
  for (const { file } of report.findings) files.set(shown(root, file), (files.get(shown(root, file)) ?? 0) + 1);

  const coverage = [
    ...(checked ? [`${plural(checked, 'color alias', 'color aliases')} checked, ${themeAware} follow the theme`] : []),
    ...(styles.checked ? [`${plural(styles.checked, 'style declaration')} checked`] : []),
    `${allowed} allowed`,
  ];
  const notes: string[] = [];
  if (report.diff) {
    const { base, elsewhere, untracked, baseUnreadable } = report.diff;
    notes.push(`Only what changed since <code>${escape(base)}</code>. ${plural(elsewhere, 'more finding')} not from this change.`);
    if (baseUnreadable) notes.push(`The tokens at <code>${escape(base)}</code> couldn't be read, so only changed lines were checked: ${escape(baseUnreadable)}`);
    for (const file of untracked) notes.push(`git doesn't track <code>${escape(shown(root, file))}</code>, so changes to it can't be seen. List its source.`);
  }
  if (report.maybes) {
    notes.push(`${plural(report.maybes, 'color')} may or may not be meant, and ${report.maybes === 1 ? "isn't" : "aren't"} here. <code>--strict</code> shows ${report.maybes === 1 ? 'it' : 'them'}.`);
  }

  const headline = errors.length ? `${plural(errors.length, 'problem')}` : 'Plumb';
  const verdict = errors.length
    ? `${project} has strayed from its system in ${plural(errorGroups.length, 'way')}.`
    : `Nothing in ${project} strays from its system${warnings.length ? `, though ${plural(warnings.length, 'thing')} may be worth a look` : ''}.`;

  const unreadable = report.unreadable.length
    ? `<section class="unreadable"><h2>Couldn't be read <span class="count">${report.unreadable.length}</span></h2><ul>${report.unreadable
        .map(({ file, line, reason }) => `<li><code>${escape(shown(root, file))}:${line}</code> ${escape(reason)}</li>`)
        .join('')}</ul></section>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${escape(errors.length ? `${plural(errors.length, 'problem')} · ${project}` : project)} · Offplumb</title>
<style>${STYLE}</style>
</head>
<body>
<header class="top" data-state="${errors.length ? 'off' : 'plumb'}">
<div class="wrap top-grid">
<div class="verdict">
<p class="kicker">Offplumb · ${escape(project)}</p>
<h1>${escape(headline)}</h1>
<p class="sentence">${escape(verdict)}</p>
<dl class="counts">
<div class="errors"><dt>Problems</dt><dd>${errors.length}</dd></div>
<div class="warnings"><dt>Warnings</dt><dd>${warnings.length}</dd></div>
<div class="health"><dt>Health</dt><dd>${health}<span>/100</span></dd></div>
</dl>
<p class="coverage">${escape(coverage.join(' · '))}</p>
${notes.map((note) => `<p class="note">${note}</p>`).join('\n')}
</div>
${figure(health)}
</div>
</header>
${
  report.findings.length
    ? `<nav class="tools" aria-label="Filters">
<div class="wrap tools-row">
<input type="search" id="search" placeholder="Search: a value, a token, a file" aria-label="Search the findings" autocomplete="off">
<select id="file" aria-label="Only in this file"><option value="">Every file (${files.size})</option>${[...files]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([file, count]) => `<option value="${escape(file)}">${escape(file)} (${count})</option>`)
        .join('')}</select>
<label class="editor">Open in <select id="editor"><option value="vscode">VS Code</option><option value="cursor">Cursor</option><option value="zed">Zed</option><option value="copy">Copy the place</option></select></label>
<button type="button" id="theme" class="theme-switch" aria-label="Switch between light and dark">◐</button>
<div class="rules" role="group" aria-label="Only these rules">${[...rules]
        .sort(([, a], [, b]) => b - a)
        .map(([rule, count]) => `<button type="button" class="chip" aria-pressed="false" data-rule="${escape(rule)}">${escape(rule)} <span>${count}</span></button>`)
        .join('')}</div>
</div>
</nav>`
    : ''
}
<main class="wrap">
${
  errorGroups.length
    ? `<section class="list" id="problems"><h2>Problems <span class="count" data-of="error">${errors.length}</span></h2>${errorGroups.map((one) => group(root, configRoot, one)).join('\n')}</section>`
    : `<section class="clean"><h2>No problems.</h2><p>Every color and size checked is the system's own, or allowed with a reason.</p></section>`
}
${
  warningGroups.length
    ? `<details class="list warnings-list" id="warnings"${errorGroups.length ? '' : ' open'}><summary><h2>Warnings <span class="count" data-of="warning">${warnings.length}</span></h2><span class="hint">Often meant. Worth a look in what you've just written.</span></summary>${warningGroups.map((one) => group(root, configRoot, one)).join('\n')}</details>`
    : ''
}
<p class="none" id="none" hidden>Nothing matches. <button type="button" id="clear">Clear the filters</button></p>
${unreadable}
</main>
${
  report.findings.length
    ? `<aside class="tray" id="tray" data-key="${escape(`offplumb-allow ${configRoot}`)}" hidden>
<div class="wrap tray-row">
<p class="tray-text" aria-live="polite"><strong id="tray-count"></strong> to paste into <code>"allow": [ ]</code> in <code>${escape(config)}</code>, after a comma if it has some already. The next check leaves them out.</p>
<div class="tray-buttons"><button type="button" id="tray-copy" class="primary">Copy</button> <button type="button" id="tray-show" aria-expanded="false">Show</button> <button type="button" id="tray-clear">Clear</button></div>
</div>
<div class="wrap"><pre id="tray-json" hidden></pre></div>
</aside>`
    : ''
}
<footer class="wrap foot" id="foot">
<p>Checked${options.date ? ` ${escape(options.date)}` : ''} by Offplumb${options.version ? ` ${escape(options.version)}` : ''}. What each rule means, with a mistake and its fix: <a href="https://offplumb.com/docs/rules/" target="_blank" rel="noopener">offplumb.com/docs/rules</a>. An exception goes in <code>allow</code>, with a reason.</p>
</footer>
<script>${SCRIPT}</script>
</body>
</html>
`;
}

const STYLE = `
:root {
  --ink: #0b1526; --night: #111f36; --snow: #f4f7fb; --fog: #b4c1d3; --yellow: #ffc629; --chalk: #e2361f; --coral: #ff9c88;
  --bg: #f2f5f5; --raised: #ffffff; --subtle: #e2e9ea; --text: #0b1526; --muted: #46556a; --link: #14489c;
  --border: #bcc8ce; --strong: #6d7c8f; --error: #b8261a; --warning: #7d6520; --warning-edge: #d9a514; --mark: rgb(226 54 31 / 12%);
  --sans: Geist, 'Geist Variable', Inter, system-ui, -apple-system, 'Segoe UI', sans-serif;
  --display: 'Big Shoulders Variable', 'Big Shoulders Display', 'Avenir Next Condensed', 'Bahnschrift Condensed', Bahnschrift, 'Roboto Condensed', 'Arial Narrow', Impact, sans-serif;
  --mono: 'Geist Mono', 'Geist Mono Variable', ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  color-scheme: light;
}
@media (prefers-color-scheme: dark) { :root:not([data-theme='light']) {
  --bg: #111f36; --raised: #1a2b47; --subtle: #223553; --text: #f4f7fb; --muted: #b4c1d3; --link: #9cc4ff;
  --border: #3a4f70; --strong: #8395b0; --error: #ff9c88; --warning: #ffc629; --warning-edge: #ffc629; --mark: rgb(255 120 95 / 16%);
  color-scheme: dark;
} }
:root[data-theme='dark'] {
  --bg: #111f36; --raised: #1a2b47; --subtle: #223553; --text: #f4f7fb; --muted: #b4c1d3; --link: #9cc4ff;
  --border: #3a4f70; --strong: #8395b0; --error: #ff9c88; --warning: #ffc629; --warning-edge: #ffc629; --mark: rgb(255 120 95 / 16%);
  color-scheme: dark;
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--text); font: 15px/1.55 var(--sans); -webkit-font-smoothing: antialiased; }
a { color: var(--link); }
code { font-family: var(--mono); font-size: 0.92em; }
:focus-visible { outline: 3px solid currentcolor; outline-offset: 2px; }
.wrap { max-width: 72rem; margin-inline: auto; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }
@media (min-width: 48rem) { .wrap { padding-left: max(2.5rem, env(safe-area-inset-left, 0px)); padding-right: max(2.5rem, env(safe-area-inset-right, 0px)); } }

/* The verdict: on the brand's ink in both themes, so it reads as the site does. */
.top { background: var(--ink); color: var(--snow); padding-block: 2.5rem 2rem; border-bottom: 6px solid var(--yellow); }
.top[data-state='off'] { border-bottom-color: var(--chalk); }
.top a, .top code { color: var(--yellow); }
.top-grid { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2rem; align-items: end; }
.kicker { margin: 0; font: 600 0.8rem/1 var(--mono); letter-spacing: 0.08em; text-transform: uppercase; color: var(--fog); }
h1 { margin: 0.4rem 0 0; font: 850 clamp(3.5rem, 2rem + 6vw, 7rem)/0.88 var(--display); font-stretch: condensed; text-transform: uppercase; letter-spacing: -0.01em; text-wrap: balance; }
.top[data-state='off'] h1 { color: var(--coral); }
.top[data-state='plumb'] h1 { color: var(--yellow); }
.sentence { margin: 0.9rem 0 0; font-size: 1.15rem; max-width: 40rem; }
.counts { display: flex; flex-wrap: wrap; gap: 0.75rem 2.5rem; margin: 1.5rem 0 0; }
.counts div { display: flex; flex-direction: column-reverse; }
.counts dt { font: 600 0.75rem/1 var(--mono); letter-spacing: 0.08em; text-transform: uppercase; color: var(--fog); margin-top: 0.35rem; }
.counts dd { margin: 0; font: 850 2.75rem/0.9 var(--display); font-stretch: condensed; }
.counts dd span { font-size: 0.5em; color: var(--fog); }
.counts .errors dd { color: var(--coral); }
.counts .warnings dd { color: var(--yellow); }
.coverage, .note { margin: 1rem 0 0; color: var(--fog); font-size: 0.9rem; }
.note { margin-top: 0.4rem; }
.plumb { width: clamp(5rem, 12vw, 8.5rem); height: auto; overflow: visible; }
.plumb .wall { fill: var(--night); stroke: var(--fog); stroke-width: 2; transform-box: view-box; transform-origin: 31px 164px; transform: rotate(calc(-1 * var(--lean))); }
.top[data-state='off'] .plumb .wall { stroke: var(--coral); }
.plumb .string { stroke: var(--yellow); stroke-width: 2; }
.plumb .bob { fill: var(--yellow); }
.plumb .ground { stroke: var(--fog); stroke-width: 2; }
@media (max-width: 34rem) { .top-grid { grid-template-columns: 1fr; } .plumb { display: none; } }

/* The filters stay in reach while the list scrolls. */
.tools { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 2; background: var(--bg); border-bottom: 1px solid var(--border); padding-block: 0.75rem; }
.tools-row { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
.tools input, .tools select, .tools button, .none button { font: inherit; font-size: 0.9rem; color: var(--text); background: var(--raised); border: 1px solid var(--border); border-radius: 6px; padding: 0.4rem 0.6rem; }
.tools input { flex: 1 1 16rem; min-width: 0; }
/* The browser's own arrow sits against the edge, whatever the padding, so the select draws its own inside it. */
.tools select { max-width: 100%; min-width: 0; appearance: none; -webkit-appearance: none; padding-right: 2.1rem; cursor: pointer;
  background-image: linear-gradient(45deg, transparent 50%, var(--muted) 50%), linear-gradient(135deg, var(--muted) 50%, transparent 50%);
  background-position: calc(100% - 1.05rem) 55%, calc(100% - 0.75rem) 55%; background-size: 0.3rem 0.3rem; background-repeat: no-repeat; }
#file { flex: 0 1 18rem; }
.editor { display: flex; gap: 0.4rem; align-items: center; color: var(--muted); font-size: 0.85rem; }
.theme-switch { cursor: pointer; }
.rules { display: flex; flex-wrap: wrap; gap: 0.4rem; flex-basis: 100%; }
.chip { cursor: pointer; font-family: var(--mono) !important; font-size: 0.8rem !important; padding: 0.2rem 0.55rem !important; border-radius: 999px !important; }
.chip span { color: var(--muted); }
.chip[aria-pressed='true'] { background: var(--text); color: var(--bg); border-color: var(--text); }
.chip[aria-pressed='true'] span { color: inherit; opacity: 0.75; }

main { padding-block: 1.5rem 3rem; display: grid; gap: 2rem; }
h2 { font: 850 2rem/1 var(--display); font-stretch: condensed; text-transform: uppercase; margin: 0 0 1rem; display: flex; align-items: baseline; gap: 0.6rem; }
.count { font: 600 0.85rem/1 var(--mono); color: var(--muted); }
.list { display: grid; gap: 0.75rem; }
.list > h2 { margin-bottom: 0.25rem; }
.warnings-list > summary { cursor: pointer; list-style: none; display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 1rem; }
.warnings-list > summary::-webkit-details-marker { display: none; }
.warnings-list > summary h2 { margin: 0; }
.warnings-list > summary h2::before { content: '▸'; font-size: 0.7em; color: var(--muted); }
.warnings-list[open] > summary h2::before { content: '▾'; }
.warnings-list[open] > summary { margin-bottom: 0.75rem; }
.hint { color: var(--muted); font-size: 0.9rem; }
.warnings-list[open] { display: grid; gap: 0.75rem; }

/* A finding: the edge says how bad, the swatches say what the reader would see in each theme. */
.finding { background: var(--raised); border: 1px solid var(--border); border-left: 5px solid var(--chalk); border-radius: 4px; padding: 0.9rem 1.1rem 1rem; min-width: 0; }
.finding[data-severity='warning'] { border-left-color: var(--warning-edge); }
.finding header { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.3rem 0.6rem; }
.mark { color: var(--error); font-weight: 700; }
.finding[data-severity='warning'] .mark { color: var(--warning); }
h3 { margin: 0; font-size: 1.02rem; font-weight: 600; min-width: 0; overflow-wrap: anywhere; flex: 1 1 auto; }
h3 code { font-size: 1em; }
h3 .swatch { vertical-align: -0.3em; margin-right: 0.5rem; }
.times { font: 700 0.85rem/1 var(--mono); color: var(--muted); }
.rule { font: 0.8rem/1 var(--mono); text-decoration: none; border: 1px solid var(--border); border-radius: 999px; padding: 0.25rem 0.55rem; }
.rule:hover { border-color: var(--strong); }
.values { display: flex; flex-wrap: wrap; gap: 0.4rem 1rem; margin-top: 0.6rem; }
.value { display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.85rem; min-width: 0; overflow-wrap: anywhere; }
.swatch { display: none; width: 1.4rem; height: 1.4rem; flex: none; border-radius: 4px; border: 1px solid var(--strong); background-image: linear-gradient(45deg, var(--subtle) 25%, transparent 25% 75%, var(--subtle) 75%), linear-gradient(45deg, var(--subtle) 25%, transparent 25% 75%, var(--subtle) 75%); background-size: 8px 8px; background-position: 0 0, 4px 4px; position: relative; overflow: hidden; }
.swatch.painted { display: inline-block; }
.swatch i { position: absolute; inset: 0; }
.theme { color: var(--muted); font: 600 0.72rem/1 var(--mono); text-transform: uppercase; letter-spacing: 0.06em; }
.message { margin: 0.6rem 0 0; max-width: 46rem; }
.because { margin: 0.4rem 0 0; color: var(--muted); font-size: 0.9rem; }
.tokens { margin: 0.55rem 0 0; display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem; font-size: 0.88rem; }
.label { color: var(--muted); font: 600 0.72rem/1 var(--mono); text-transform: uppercase; letter-spacing: 0.06em; margin-right: 0.2rem; }
.token { background: var(--subtle); border: 1px solid transparent; border-radius: 4px; padding: 0.1rem 0.4rem; color: var(--text); overflow-wrap: anywhere; }
button.token { cursor: copy; font: inherit; }
button.token:hover { border-color: var(--strong); }
button.token.copied { border-color: var(--text); }
.arrow { color: var(--muted); }
.places { list-style: none; margin: 0.7rem 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 0.25rem 1.1rem; font: 0.85rem/1.5 var(--mono); }
.places li { min-width: 0; overflow-wrap: anywhere; }
.place { text-decoration: none; color: var(--link); }
.place:hover { text-decoration: underline; }
.place .line { color: var(--muted); }
.place.copied::after { content: ' copied'; color: var(--muted); }
.more { margin-top: 0.35rem; font-size: 0.85rem; }
.more summary { cursor: pointer; color: var(--muted); }
.clean h2 { color: var(--text); }
.clean p, .none { color: var(--muted); margin: 0; }
.unreadable ul { margin: 0; padding-left: 1.1rem; }
.unreadable li { margin-bottom: 0.3rem; overflow-wrap: anywhere; }
.foot { padding-block: 1.5rem 3rem; color: var(--muted); font-size: 0.85rem; border-top: 1px solid var(--border); }
.foot p { margin: 0; max-width: 46rem; }
/* Saying a finding is meant: a reason, then an entry for allow in the tray. */
.allow { margin-top: 0.75rem; padding-top: 0.6rem; border-top: 1px dashed var(--border); font-size: 0.85rem; }
.allow button, .tray button { font: inherit; color: var(--text); background: var(--raised); border: 1px solid var(--border); border-radius: 6px; padding: 0.3rem 0.65rem; cursor: pointer; }
.allow button:hover, .tray button:hover { border-color: var(--strong); }
.allow-open { color: var(--muted) !important; }
.allow-form { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
.allow-form label { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; flex: 1 1 22rem; min-width: 0; color: var(--muted); }
.allow-form input { flex: 1 1 14rem; min-width: 0; font: inherit; color: var(--text); background: var(--bg); border: 1px solid var(--strong); border-radius: 6px; padding: 0.35rem 0.6rem; }
.allow-form button[type='submit'] { background: var(--text); color: var(--bg); border-color: var(--text); }
.allow-done { margin: 0; display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: baseline; }
.allow-reason { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
.finding.is-allowed { border-left-style: dashed; }
.finding.is-allowed > :not(.allow):not(header) { opacity: 0.45; }
.finding.is-allowed h3 { text-decoration: line-through; text-decoration-color: var(--muted); }
.tray { position: sticky; bottom: 0; z-index: 3; background: var(--ink); color: var(--snow); border-top: 4px solid var(--yellow); padding-block: 0.8rem calc(0.8rem + env(safe-area-inset-bottom, 0px)); }
.tray code { color: var(--yellow); }
.tray-row { display: flex; flex-wrap: wrap; gap: 0.6rem 1.5rem; align-items: center; justify-content: space-between; }
.tray-text { margin: 0; flex: 1 1 26rem; min-width: 0; font-size: 0.9rem; }
.tray-text strong { font: 850 1.35rem/1 var(--display); font-stretch: condensed; text-transform: uppercase; color: var(--yellow); margin-right: 0.3rem; }
.tray-buttons { display: flex; gap: 0.5rem; }
.tray button { background: var(--night); color: var(--snow); border-color: var(--fog); }
.tray .primary { background: var(--yellow); color: var(--ink); border-color: var(--yellow); font-weight: 600; }
.tray pre { margin: 0.75rem 0 0; max-height: 40vh; overflow: auto; padding: 0.75rem; background: var(--night); border: 1px solid var(--fog); border-radius: 4px; font: 0.8rem/1.5 var(--mono); color: var(--snow); white-space: pre; }
[hidden] { display: none !important; }
`;

// Filters, swatches, editor links and copying. It reads only the page, and keeps two choices in local storage.
const SCRIPT = `
(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch {} },
  };

  // A value is painted only when the browser takes it as a color, so nothing in it can load anything.
  for (const swatch of $$('.swatch')) {
    const color = swatch.dataset.color;
    if (/var\\(/i.test(color) || !window.CSS || !CSS.supports('color', color)) continue;
    const fill = document.createElement('i');
    fill.style.backgroundColor = color;
    swatch.append(fill);
    swatch.classList.add('painted');
  }

  const saved = store.get('offplumb-theme');
  if (saved) document.documentElement.dataset.theme = saved;
  $('#theme')?.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme
      ? document.documentElement.dataset.theme === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = dark ? 'light' : 'dark';
    store.set('offplumb-theme', document.documentElement.dataset.theme);
  });

  const copy = (text, element) => {
    const done = () => { element.classList.add('copied'); setTimeout(() => element.classList.remove('copied'), 1200); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => {});
  };
  for (const button of $$('button.token')) button.addEventListener('click', () => copy(button.dataset.copy, button));

  const editors = {
    vscode: (path, line) => 'vscode://file' + (path.startsWith('/') ? '' : '/') + encodeURI(path) + ':' + line,
    cursor: (path, line) => 'cursor://file' + (path.startsWith('/') ? '' : '/') + encodeURI(path) + ':' + line,
    zed: (path, line) => 'zed://file' + (path.startsWith('/') ? '' : '/') + encodeURI(path) + ':' + line,
  };
  const editor = $('#editor');
  const linkTo = (name) => {
    for (const place of $$('.place')) {
      const path = place.dataset.path.replace(/\\\\/g, '/');
      place.href = editors[name] ? editors[name](path, place.dataset.line) : '#';
    }
  };
  if (editor) {
    const chosen = store.get('offplumb-editor');
    if (chosen && [...editor.options].some((option) => option.value === chosen)) editor.value = chosen;
    linkTo(editor.value);
    editor.addEventListener('change', () => { store.set('offplumb-editor', editor.value); linkTo(editor.value); });
    document.addEventListener('click', (event) => {
      const place = event.target.closest && event.target.closest('.place');
      if (!place || editor.value !== 'copy') return;
      event.preventDefault();
      copy(place.dataset.path + ':' + place.dataset.line, place);
    });
  }

  const search = $('#search');
  const file = $('#file');
  const chips = $$('.chip');
  const apply = () => {
    const text = (search?.value || '').trim().toLowerCase();
    const only = file?.value || '';
    const rules = new Set(chips.filter((chip) => chip.getAttribute('aria-pressed') === 'true').map((chip) => chip.dataset.rule));
    const shown = { error: 0, warning: 0 };
    for (const finding of $$('.finding')) {
      const show = (!rules.size || rules.has(finding.dataset.rule)) &&
        (!only || finding.dataset.files.split('\\n').includes(only)) &&
        (!text || finding.dataset.search.includes(text));
      finding.hidden = !show;
      if (show) shown[finding.dataset.severity] += Number(finding.dataset.count);
      for (const place of finding.querySelectorAll('.places li')) place.hidden = Boolean(only) && place.dataset.file !== only;
    }
    for (const count of $$('.count[data-of]')) count.textContent = shown[count.dataset.of];
    const problems = $('#problems');
    if (problems) problems.hidden = !shown.error && Boolean(text || only || rules.size);
    const warnings = $('#warnings');
    if (warnings) {
      warnings.hidden = !shown.warning;
      if (!shown.error && shown.warning && (text || only || rules.size)) warnings.open = true;
    }
    const none = $('#none');
    if (none) none.hidden = Boolean(shown.error || shown.warning);
  };
  search?.addEventListener('input', apply);
  file?.addEventListener('change', apply);
  for (const chip of chips) chip.addEventListener('click', () => {
    chip.setAttribute('aria-pressed', chip.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    apply();
  });
  $('#clear')?.addEventListener('click', () => {
    if (search) search.value = '';
    if (file) file.value = '';
    for (const chip of chips) chip.setAttribute('aria-pressed', 'false');
    apply();
  });
  // Exceptions: each card's entry for allow with the reason given, kept in this browser until they're pasted.
  const tray = $('#tray');
  if (tray) {
    let chosen = {};
    try { chosen = JSON.parse(store.get(tray.dataset.key) || '{}') || {}; } catch {}
    // What a check since has left out was pasted already, so it isn't offered again.
    const here = new Set($$('.allow').map((allow) => allow.dataset.allow));
    chosen = Object.fromEntries(Object.entries(chosen).filter(([key]) => here.has(key)));
    const json = $('#tray-json');
    const line = (entry) => '{ ' + Object.entries(entry).map(([key, value]) => JSON.stringify(key) + ': ' + JSON.stringify(value)).join(', ') + ' }';
    const text = () => Object.values(chosen).map(line).join(',\\n');
    const show = () => {
      const count = Object.keys(chosen).length;
      tray.hidden = !count;
      $('#tray-count').textContent = count + (count === 1 ? ' exception' : ' exceptions');
      json.textContent = text();
      store.set(tray.dataset.key, JSON.stringify(chosen));
      for (const allow of $$('.allow')) {
        const entry = chosen[allow.dataset.allow];
        allow.closest('.finding').classList.toggle('is-allowed', Boolean(entry));
        allow.querySelector('.allow-open').hidden = Boolean(entry) || !allow.querySelector('.allow-form').hidden;
        allow.querySelector('.allow-done').hidden = !entry;
        allow.querySelector('.allow-reason').textContent = entry ? entry.reason : '';
      }
    };
    for (const allow of $$('.allow')) {
      const form = allow.querySelector('.allow-form');
      const input = form.querySelector('input');
      allow.querySelector('.allow-open').addEventListener('click', () => { form.hidden = false; show(); input.focus(); });
      allow.querySelector('.allow-cancel').addEventListener('click', () => { form.hidden = true; show(); });
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const reason = input.value.trim();
        if (!reason) return input.focus();
        chosen[allow.dataset.allow] = { ...JSON.parse(allow.dataset.allow), reason };
        form.hidden = true;
        input.value = '';
        show();
      });
      input.addEventListener('keydown', (event) => { if (event.key === 'Escape') { form.hidden = true; show(); } });
      allow.querySelector('.allow-undo').addEventListener('click', () => {
        chosen = Object.fromEntries(Object.entries(chosen).filter(([key]) => key !== allow.dataset.allow));
        show();
      });
    }
    const reveal = (open) => { json.hidden = !open; $('#tray-show').setAttribute('aria-expanded', String(open)); $('#tray-show').textContent = open ? 'Hide' : 'Show'; };
    $('#tray-show').addEventListener('click', () => reveal(json.hidden));
    $('#tray-clear').addEventListener('click', () => { chosen = {}; reveal(false); show(); });
    $('#tray-copy').addEventListener('click', () => {
      const button = $('#tray-copy');
      const done = () => { button.textContent = 'Copied'; setTimeout(() => { button.textContent = 'Copy'; }, 1500); };
      // Where the clipboard is refused, the entries are shown and selected, to copy by hand.
      const select = () => { reveal(true); const range = document.createRange(); range.selectNodeContents(json); getSelection().removeAllRanges(); getSelection().addRange(range); };
      if (navigator.clipboard) navigator.clipboard.writeText(text()).then(done, select);
      else select();
    });
    show();
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === '/' && search && document.activeElement !== search && !/input|select|textarea/i.test(document.activeElement?.tagName || '')) {
      event.preventDefault();
      search.focus();
    }
  });
})();
`;
