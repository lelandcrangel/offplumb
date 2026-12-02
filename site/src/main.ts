import { defineCustomElement as defineBadge } from '@pitchfork-ui/elements/components/pf-badge.js';
import { defineCustomElement as defineButtonGroupItem } from '@pitchfork-ui/elements/components/pf-button-group-item.js';
import { defineCustomElement as defineButtonGroup } from '@pitchfork-ui/elements/components/pf-button-group.js';
import { defineCustomElement as defineButton } from '@pitchfork-ui/elements/components/pf-button.js';
import { defineCustomElement as defineHeaderNavigation } from '@pitchfork-ui/elements/components/pf-header-navigation.js';
import { defineCustomElement as defineNavItem } from '@pitchfork-ui/elements/components/pf-nav-item.js';
import { defineCustomElement as defineSwitch } from '@pitchfork-ui/elements/components/pf-switch.js';
import { defineCustomElement as defineTextarea } from '@pitchfork-ui/elements/components/pf-textarea.js';
import darkCss from '@pitchfork-ui/tokens/dist/css/dark-semantic.css';
import themeCss from '@pitchfork-ui/tokens/dist/css/theme.css';
import variablesCss from '@pitchfork-ui/tokens/dist/css/variables.css';
import type { Finding } from '../../packages/core/src/types.js';
import { run } from './engine.js';
import { caught, KIT, KIT_LAYOUT, KIT_TOKENS, type Part } from './kit.js';
import { COMPONENT, SAMPLES, THEME_CSS } from './samples.js';
import { setUpTheme } from './theme-switch.js';

for (const define of [
  defineBadge,
  defineButton,
  defineButtonGroup,
  defineButtonGroupItem,
  defineHeaderNavigation,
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
const editor = find<Textarea>('#screen-css');
const verdict = find<HTMLElement>('#verdict');
const list = find<HTMLElement>('#findings');
const story = find<HTMLElement>('#story');
const claim = find<HTMLElement>('#claim');
const claimSaid = find<HTMLElement>('#claim-said');
const toggle = find<HTMLElement>('#toggle');
const strays = find<HTMLElement>('#strays');
const stage = find<HTMLElement>('#stage');
const planted = find<HTMLElement>('#planted');

const systemCss = [variablesCss, darkCss, themeCss.replace(/@import[^;]+;/g, '')].join('\n');

/** The previews' arrangement, which isn't in the editor, so what is there stays short. */
const LAYOUT = `
  :host { display: block; }
  .page { box-sizing: border-box; color: var(--color-semantic-text-default); display: grid;
    font-family: 'Geist Variable', Geist, system-ui, sans-serif; gap: var(--space-4); text-align: start; }
  .row { align-items: center; display: flex; gap: var(--space-2); justify-content: space-between; }
  .title, .total, ul { margin: 0; }
  .title { line-height: var(--font-line-height-tight); }
  .total { font-size: var(--font-size-sm); margin-block: var(--space-2); }
  .total strong { color: var(--color-semantic-text-default); font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-semibold); line-height: var(--font-line-height-tight); }
  .track { background: var(--color-semantic-status-neutral-background); border-radius: var(--radius-full);
    height: 8px; overflow: hidden; }
  .fill { border-radius: var(--radius-full); height: 8px; width: 62%; }
  ul { font-size: var(--font-size-sm); list-style: none; margin-top: var(--space-3); padding: 0; }
  li { border-bottom: 1px solid var(--color-semantic-border-default); padding-block: var(--space-2); }
  .actions { margin-top: var(--space-4); }
  .save { border: 0; font: inherit; font-size: var(--font-size-sm); font-weight: var(--font-weight-semibold); }
  .actions > :first-child { margin-inline-start: calc(-1 * var(--space-3)); }
`;

const SCREEN = `<div class="page" inert>
  <div class="screen">
    <div class="row"><p class="title">Storage</p><pf-badge>Trial</pf-badge></div>
    <p class="total"><strong>62 GB</strong> <span class="size">of 100 GB used</span></p>
    <div class="track"><div class="fill"></div></div>
    <ul>
      <li class="row">Photos<span class="size">31 GB</span></li>
      <li class="row">Videos<span class="size">22 GB</span></li>
      <li class="row">Backups<span class="size">9 GB</span></li>
    </ul>
    <div class="row actions"><pf-button variant="ghost" size="sm">Manage files</pf-button><button class="save">Add space</button></div>
  </div>
</div>`;

const layout = new CSSStyleSheet();
layout.replaceSync(LAYOUT);
const kitLayout = new CSSStyleSheet();
kitLayout.replaceSync(KIT_LAYOUT);

/** The same text the rules read, aimed at a preview rather than the page. */
const scoped = (css: string) =>
  css.replace(/\[data-theme=(['"])dark\1\]/g, ":host([data-preview='dark'])").replace(/:root\b/g, ':host');

const base = new CSSStyleSheet();
base.replaceSync(scoped(systemCss).replace(/(^|\n)body \{[^}]*\}/g, ''));
const kitBase = new CSSStyleSheet();
kitBase.replaceSync(scoped(KIT_TOKENS));

/** A preview: its markup, and the sheet that's whatever is being shown. */
function preview(host: HTMLElement) {
  const root = host.attachShadow({ mode: 'open' });
  const sheet = new CSSStyleSheet();
  const show = (markup: string, sheets: CSSStyleSheet[], css: string) => {
    root.innerHTML = markup;
    sheet.replaceSync(css);
    root.adoptedStyleSheets = [...sheets, sheet];
  };
  return show;
}

const SCREEN_SHEETS = () => [base, layout];
const [systemShow, heroShow] = [...document.querySelectorAll<HTMLElement>('.half .preview')].map(preview);
systemShow!(SCREEN, SCREEN_SHEETS(), `${scoped(THEME_CSS)}\n${COMPONENT}`);

// The two screens at the top are in the page's theme, so the switch changes the first screen, and a dark page
// shows what strays: what's on the system goes dark with it, and what's written by hand doesn't.
const heroPreviews = [...document.querySelectorAll<HTMLElement>('.half .preview')];
const followPage = () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  for (const host of heroPreviews) host.dataset.preview = theme;
};
followPage();
new MutationObserver(followPage).observe(document.documentElement, { attributeFilter: ['data-theme'] });
const benchShows = [...document.querySelectorAll<HTMLElement>('.bench .preview')].map(preview);

const inner = (editor: Textarea) => editor.shadowRoot?.querySelector('textarea') ?? undefined;

/** Puts the cursor on a finding's line. */
function select(line: number) {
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
  const element = document.createElement('li');
  const head = document.createElement('div');
  head.className = 'finding-head';
  const badge = document.createElement('pf-badge');
  badge.setAttribute('variant', finding.severity === 'error' ? 'danger' : 'warning');
  badge.textContent = finding.severity === 'error' ? 'Error' : 'Warning';
  const place = document.createElement('button');
  place.type = 'button';
  place.className = 'place';
  place.textContent = `${finding.file.slice(1)}:${finding.line}`;
  place.addEventListener('click', () => select(finding.line));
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
function mark(findings: Finding[]) {
  const lines = [...new Set(findings.map((finding) => finding.line))];
  const bands = lines.map(
    (line) =>
      `linear-gradient(var(--mark), var(--mark)) 0 calc(var(--top) + ${line - 1} * var(--line)) / 100% var(--line) no-repeat local`,
  );
  editor.style.setProperty('--marks', bands.join(', ') || 'none');
}

const count = (total: number, noun: string) => `${total} ${noun}${total === 1 ? '' : 's'}`;
const said_ = (errors: number, warnings: number) =>
  errors + warnings ? [errors && count(errors, 'error'), warnings && count(warnings, 'warning')].filter(Boolean).join(' and ') : 'Plumb';

// --- The top of the page: the storage screen, strayed or not

let heroFixed = false;
function showHero() {
  const code = heroFixed ? COMPONENT : SAMPLES[0]!.component;
  heroShow!(SCREEN, SCREEN_SHEETS(), `${scoped(THEME_CSS)}\n${code}`);
  const { findings } = run(systemCss, code);
  const errors = findings.filter((finding) => finding.severity === 'error').length;
  // Everything in the code that isn't the system's, in the order it's written.
  const values = [...findings].sort((a, b) => a.line - b.line).map(({ value, property }) => value ?? property);
  strays.replaceChildren(
    ...[...new Set(values)].map((value) => {
      const item = document.createElement('li');
      const text = document.createElement('code');
      text.textContent = value;
      item.append(text);
      return item;
    }),
  );
  story.textContent = (heroFixed ? SAMPLES[1]! : SAMPLES[0]!).story;
  stage.style.setProperty('--lean', `${errors ? 4 : 0}deg`);
  claim.replaceChildren(errors ? 'Code strays ' : 'Code sticks ', document.createElement('br'), errors ? 'from it.' : 'to it.');
  stage.dataset.state = errors ? 'broken' : 'fixed';
  toggle.textContent = errors ? 'Show it fixed' : 'Show it strayed';
  claimSaid.textContent = errors ? ' Code strays from it.' : ' Code sticks to it.';
}
showHero();
toggle.addEventListener('click', () => {
  heroFixed = !heroFixed;
  showHero();
});

// --- Try it: the screen, or one of the kit's ten components

const SCREEN_PART = { id: 'screen', label: 'Storage screen', file: 'screen.css', strayed: SAMPLES[0]!.component, clean: COMPONENT };
type Choice = typeof SCREEN_PART | Part;
const CHOICES: Choice[] = [SCREEN_PART, ...KIT];
let chosen: Choice = SCREEN_PART;
let original = '';

function update() {
  const isKit = chosen !== SCREEN_PART;
  const part = chosen as Part;
  const holds = isKit ? part.holds.map((id) => KIT.find((each) => each.id === id)!.clean).join('\n') : '';
  const { findings, problem } = isKit ? run(KIT_TOKENS, editor.value, chosen.file, '') : run(systemCss, editor.value);
  for (const show of benchShows) {
    if (isKit) show(`<div class="page" inert>${part.markup}</div>`, [kitBase, kitLayout], `${holds}\n${editor.value}`);
    else show(SCREEN, SCREEN_SHEETS(), `${scoped(THEME_CSS)}\n${editor.value}`);
  }

  if (problem) {
    verdict.textContent = 'This CSS can’t be read yet';
    verdict.dataset.state = 'waiting';
    planted.hidden = true;
    const note = document.createElement('li');
    const text = document.createElement('p');
    text.textContent = problem;
    note.append(text);
    list.replaceChildren(note);
    return;
  }
  const errors = findings.filter((finding) => finding.severity === 'error').length;
  const warnings = findings.length - errors;
  mark(findings);
  list.replaceChildren(...findings.map(entry));
  verdict.textContent = said_(errors, warnings);
  verdict.dataset.state = errors ? 'error' : warnings ? 'waiting' : 'clean';
  // What it found of what was planted, while the code is as it was.
  planted.hidden = !isKit || editor.value !== part.strayed;
  if (!planted.hidden) {
    planted.textContent = `${count(part.planted.length, 'stray')} were planted here by someone who hadn’t seen the rules. It finds ${caught(part, findings)} of them.`;
  }
}

let waiting: number | undefined;
editor.addEventListener('pfInput', () => {
  clearTimeout(waiting);
  waiting = window.setTimeout(update, 180);
});

const version = find<HTMLElement & { value: string }>('#version');
function load() {
  original = version.value === 'clean' ? chosen.clean : chosen.strayed;
  editor.value = original;
  editor.setAttribute('label', chosen.file);
  const box = inner(editor);
  if (box) box.scrollTop = 0;
  update();
}

const samples = find<HTMLElement & { value: string }>('#samples');
for (const choice of CHOICES) {
  const item = document.createElement('pf-button-group-item');
  item.setAttribute('value', choice.id);
  item.textContent = choice.label;
  samples.append(item);
}
samples.value = SCREEN_PART.id;
samples.addEventListener('pfSelectionChange', () => {
  chosen = CHOICES.find((choice) => choice.id === samples.value) ?? SCREEN_PART;
  load();
});
version.value = 'strayed';
version.addEventListener('pfSelectionChange', load);

void Promise.all([customElements.whenDefined('pf-textarea'), customElements.whenDefined('pf-button-group')]).then(load);
