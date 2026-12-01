import { defineCustomElement as defineBadge } from '@pitchfork-ui/elements/components/pf-badge.js';
import { defineCustomElement as defineButtonGroupItem } from '@pitchfork-ui/elements/components/pf-button-group-item.js';
import { defineCustomElement as defineButtonGroup } from '@pitchfork-ui/elements/components/pf-button-group.js';
import { defineCustomElement as defineButton } from '@pitchfork-ui/elements/components/pf-button.js';
import { defineCustomElement as defineHeaderNavigation } from '@pitchfork-ui/elements/components/pf-header-navigation.js';
import { defineCustomElement as defineInlineCta } from '@pitchfork-ui/elements/components/pf-inline-cta.js';
import { defineCustomElement as defineNavItem } from '@pitchfork-ui/elements/components/pf-nav-item.js';
import { defineCustomElement as defineSwitch } from '@pitchfork-ui/elements/components/pf-switch.js';
import { defineCustomElement as defineTextarea } from '@pitchfork-ui/elements/components/pf-textarea.js';
import darkCss from '@pitchfork-ui/tokens/dist/css/dark-semantic.css';
import themeCss from '@pitchfork-ui/tokens/dist/css/theme.css';
import variablesCss from '@pitchfork-ui/tokens/dist/css/variables.css';
import type { Finding } from '../../packages/core/src/types.js';
import { run, THEME } from './engine.js';
import { SAMPLES, type Sample } from './samples.js';
import { setUpTheme } from './theme-switch.js';

for (const define of [
  defineBadge,
  defineButton,
  defineButtonGroup,
  defineButtonGroupItem,
  defineHeaderNavigation,
  defineInlineCta,
  defineNavItem,
  defineSwitch,
  defineTextarea,
]) {
  define();
}

const find = <T extends Element>(selector: string) => document.querySelector<T>(selector)!;

// --- The page's own theme

setUpTheme();

// --- The demo

type Textarea = HTMLElement & { value: string };
const themeEditor = find<Textarea>('#theme-css');
const componentEditor = find<Textarea>('#meter-css');
const verdict = find<HTMLElement>('#verdict');
const list = find<HTMLElement>('#findings');
const story = find<HTMLElement>('#story');
const claim = find<HTMLElement>('#claim');
const claimSaid = find<HTMLElement>('#claim-said');
const toggle = find<HTMLElement>('#toggle');
const stage = find<HTMLElement>('#stage');

const systemCss = [variablesCss, darkCss, themeCss.replace(/@import[^;]+;/g, '')].join('\n');

/** The previews' arrangement, which isn't in the editors, so what is there stays short. */
const LAYOUT = `
  :host { display: block; }
  .page { box-sizing: border-box; color: var(--color-semantic-text-default); display: grid;
    font-family: 'Geist Variable', Geist, system-ui, sans-serif; gap: var(--space-4); text-align: start; }
  .row { align-items: center; display: flex; gap: var(--space-2); justify-content: space-between; }
  .heading, .used, ul { margin: 0; }
  .used { color: var(--color-semantic-text-muted); font-size: var(--font-size-sm); margin-top: var(--space-2); }
  .used strong { color: var(--color-semantic-text-default); font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-semibold); line-height: var(--font-line-height-tight); }
  .track { height: 8px; overflow: hidden; }
  .fill { height: 8px; width: 62%; }
  ul { font-size: var(--font-size-sm); list-style: none; margin-top: var(--space-3); padding: 0; }
  li { border-bottom: 1px solid var(--color-semantic-border-default); padding-block: var(--space-2); }
  li span { color: var(--color-semantic-text-muted); }
  .actions { margin-top: var(--space-4); }
  .actions > :first-child { margin-inline-start: calc(-1 * var(--space-3)); }
`;

const CARD = `<div class="page" inert>
  <div class="meter">
    <div class="row"><p class="heading">Storage</p><pf-badge>Trial</pf-badge></div>
    <p class="used"><strong>62 GB</strong> of 100 GB used</p>
    <div class="track"><div class="fill"></div></div>
    <ul>
      <li class="row">Photos<span>31 GB</span></li>
      <li class="row">Videos<span>22 GB</span></li>
      <li class="row">Backups<span>9 GB</span></li>
    </ul>
    <div class="row actions"><pf-button variant="ghost" size="sm">Manage files</pf-button><pf-button size="sm">Add space</pf-button></div>
  </div>
  <pf-inline-cta tone="success" icon="circle-check">Backup finished<span slot="description">Everything is saved.</span></pf-inline-cta>
</div>`;

const layout = new CSSStyleSheet();
layout.replaceSync(LAYOUT);

/** The same text the rules read, aimed at a preview rather than the page. */
const scoped = (css: string) =>
  css.replace(/\[data-theme=(['"])dark\1\]/g, ":host([data-preview='dark'])").replace(/:root\b/g, ':host');

const base = new CSSStyleSheet();
base.replaceSync(scoped(systemCss).replace(/(^|\n)body \{[^}]*\}/g, ''));

const sheets = [...document.querySelectorAll<HTMLElement>('.preview')].map((host) => {
  const root = host.attachShadow({ mode: 'open' });
  const sheet = new CSSStyleSheet();
  root.innerHTML = CARD;
  root.adoptedStyleSheets = [base, layout, sheet];
  return sheet;
});

const inner = (editor: Textarea) => editor.shadowRoot?.querySelector('textarea') ?? undefined;

/** Puts the cursor on a finding's line. */
function select(editor: Textarea, line: number) {
  const box = inner(editor);
  if (!box) return;
  const lines = box.value.split('\n');
  const start = lines.slice(0, line - 1).reduce((total, text) => total + text.length + 1, 0);
  const text = lines[line - 1] ?? '';
  box.focus();
  box.setSelectionRange(start + text.length - text.trimStart().length, start + text.length);
  const height = parseFloat(getComputedStyle(box).lineHeight);
  box.scrollTop = Math.max(0, (line - 1) * height - box.clientHeight / 2);
}

function entry(finding: Finding): HTMLLIElement {
  const inTheme = finding.file === THEME;
  const element = document.createElement('li');
  const head = document.createElement('div');
  head.className = 'finding-head';
  const badge = document.createElement('pf-badge');
  badge.setAttribute('variant', finding.severity === 'error' ? 'danger' : 'warning');
  badge.textContent = finding.severity === 'error' ? 'Error' : 'Warning';
  const place = document.createElement('button');
  place.type = 'button';
  place.className = 'place';
  place.textContent = `${inTheme ? 'theme.css' : 'meter.css'}:${finding.line}`;
  place.addEventListener('click', () => select(inTheme ? themeEditor : componentEditor, finding.line));
  const rule = document.createElement('code');
  rule.textContent = finding.rule;
  head.append(badge, place, rule);
  // What's wrong is the first sentence. The rest is there for whoever wants it.
  const [first, ...others] = finding.message.split(/(?<=[.?]) (?=[A-Z-])/);
  const message = document.createElement('p');
  message.append(...said(first!));
  element.append(head, message);
  if (others.length) {
    const more = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Why, and what to use';
    const rest = document.createElement('p');
    rest.append(...said(others.join(' ')));
    more.append(summary, rest);
    element.append(more);
  }
  return element;
}

/** A message, with the names in it set as code. */
function said(text: string): (string | HTMLElement)[] {
  return text.split(/(\(?--[\w-]*\w)/).map((part) => {
    if (!/^\(?--/.test(part)) return part;
    const token = document.createElement('code');
    token.textContent = part;
    return token;
  });
}

/** Bands behind the lines with findings. They scroll with the text, as a textarea's background can. */
function mark(editor: Textarea, findings: Finding[]) {
  const lines = [...new Set(findings.map((finding) => finding.line))];
  const bands = lines.map(
    (line) =>
      `linear-gradient(var(--mark), var(--mark)) 0 calc(var(--top) + ${line - 1} * var(--line)) / 100% var(--line) no-repeat local`,
  );
  editor.style.setProperty('--marks', bands.join(', ') || 'none');
}

const count = (total: number, noun: string) => `${total} ${noun}${total === 1 ? '' : 's'}`;

function update() {
  const { findings, problem } = run(systemCss, themeEditor.value, componentEditor.value);
  for (const sheet of sheets) sheet.replaceSync(`${scoped(themeEditor.value)}\n${componentEditor.value}`);

  if (problem) {
    verdict.textContent = 'This CSS can’t be read yet';
    verdict.dataset.state = 'waiting';
    const note = document.createElement('li');
    const text = document.createElement('p');
    text.textContent = problem;
    note.append(text);
    list.replaceChildren(note);
    return;
  }
  const errors = findings.filter((finding) => finding.severity === 'error').length;
  const warnings = findings.length - errors;
  mark(
    themeEditor,
    findings.filter((finding) => finding.file === THEME),
  );
  mark(
    componentEditor,
    findings.filter((finding) => finding.file !== THEME),
  );
  list.replaceChildren(...findings.map(entry));
  verdict.textContent = findings.length
    ? [errors && count(errors, 'error'), warnings && count(warnings, 'warning')].filter(Boolean).join(' and ')
    : 'Plumb';
  verdict.dataset.state = errors ? 'error' : warnings ? 'waiting' : 'clean';
  stage.style.setProperty('--lean', `${errors ? 3 + Math.min(errors - 1, 1) : 0}deg`);
  claim.replaceChildren('The UI is ', document.createElement('br'), errors ? 'still wrong.' : 'right, too.');
  stage.dataset.state = errors ? 'broken' : 'fixed';
  toggle.textContent = errors ? 'Show it fixed' : 'Show it broken';
  claimSaid.textContent = errors ? ' The UI is still wrong.' : ' The UI is right, too.';
}

let waiting: number | undefined;
for (const editor of [themeEditor, componentEditor]) {
  editor.addEventListener('pfInput', () => {
    clearTimeout(waiting);
    waiting = window.setTimeout(update, 180);
  });
}

function load(sample: Sample) {
  themeEditor.value = sample.theme;
  componentEditor.value = sample.component;
  story.textContent = sample.story;
  for (const editor of [themeEditor, componentEditor]) {
    const box = inner(editor);
    if (box) box.scrollTop = 0;
  }
  update();
}

const samples = find<HTMLElement & { value: string }>('#samples');
for (const sample of SAMPLES) {
  const item = document.createElement('pf-button-group-item');
  item.setAttribute('value', sample.id);
  item.textContent = sample.label;
  samples.append(item);
}
samples.value = SAMPLES[0]!.id;
samples.addEventListener('pfSelectionChange', () => {
  load(SAMPLES.find((sample) => sample.id === samples.value) ?? SAMPLES[0]!);
});

// Fixes what's there, and puts back whichever mistake it was.
const FIXED = SAMPLES.find((sample) => sample.id === 'fixed')!;
let broken = SAMPLES[0]!;
toggle.addEventListener('click', () => {
  const next = stage.dataset.state === 'fixed' ? broken : FIXED;
  if (next === FIXED) broken = SAMPLES.find((sample) => sample.id === samples.value && sample !== FIXED) ?? broken;
  samples.value = next.id;
  load(next);
  if (next === FIXED) story.textContent = broken.fixed ?? FIXED.story;
});

void Promise.all([customElements.whenDefined('pf-textarea'), customElements.whenDefined('pf-button-group')]).then(() =>
  load(SAMPLES[0]!),
);

// --- Before and after

const reveal = find<HTMLInputElement>('#reveal');
const compare = find<HTMLElement>('#compare');
reveal.addEventListener('input', () => compare.style.setProperty('--at', `${reveal.value}%`));
