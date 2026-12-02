// The ten components in examples/kit, as the demo shows them.
import alertCss from '../../examples/kit/strayed/alert.css';
import badgeCss from '../../examples/kit/strayed/badge.css';
import buttonCss from '../../examples/kit/strayed/button.css';
import cardCss from '../../examples/kit/strayed/card.css';
import checkboxCss from '../../examples/kit/strayed/checkbox.css';
import menuCss from '../../examples/kit/strayed/menu.css';
import modalCss from '../../examples/kit/strayed/modal.css';
import tabsCss from '../../examples/kit/strayed/tabs.css';
import tagCss from '../../examples/kit/strayed/tag.css';
import fieldCss from '../../examples/kit/strayed/text-field.css';
import alertClean from '../../examples/kit/on-system/alert.css';
import badgeClean from '../../examples/kit/on-system/badge.css';
import buttonClean from '../../examples/kit/on-system/button.css';
import cardClean from '../../examples/kit/on-system/card.css';
import checkboxClean from '../../examples/kit/on-system/checkbox.css';
import menuClean from '../../examples/kit/on-system/menu.css';
import modalClean from '../../examples/kit/on-system/modal.css';
import tabsClean from '../../examples/kit/on-system/tabs.css';
import tagClean from '../../examples/kit/on-system/tag.css';
import fieldClean from '../../examples/kit/on-system/text-field.css';
import tokens from '../../examples/kit/tokens.css';
import key from '../../examples/kit/strays.json' with { type: 'json' };
import type { Finding } from '../../packages/core/src/types.js';

export const KIT_TOKENS = tokens;

/** What was planted in a component, by someone who hadn't seen the rules. */
interface Planted {
  line: number;
  property: string;
  value: string;
  also?: { line: number; property: string }[];
}

export interface Part {
  id: string;
  label: string;
  file: string;
  strayed: string;
  clean: string;
  markup: string;
  /** The smaller parts it holds, whose own styles it sits on. */
  holds: string[];
  planted: Planted[];
}

const BUTTON = '<button class="button">Add space</button><button class="button button-secondary">Manage</button>';

const PARTS: Omit<Part, 'planted'>[] = [
  { id: 'badge', label: 'Badge', file: 'badge.css', strayed: badgeCss, clean: badgeClean, holds: [],
    markup: '<div class="row"><span class="badge">Trial</span><span class="badge badge-info">New</span><span class="badge badge-success">Paid</span><span class="badge badge-danger">Overdue</span></div>' },
  { id: 'tag', label: 'Tag', file: 'tag.css', strayed: tagCss, clean: tagClean, holds: [],
    markup: '<div class="row"><span class="tag">Photos <button class="tag-remove" aria-label="Remove">×</button></span><span class="tag">Videos <button class="tag-remove" aria-label="Remove">×</button></span></div>' },
  { id: 'button', label: 'Button', file: 'button.css', strayed: buttonCss, clean: buttonClean, holds: [],
    markup: `<div class="row">${BUTTON}<button class="button button-small">Small</button><button class="button" disabled>Off</button></div>` },
  { id: 'text-field', label: 'Text field', file: 'text-field.css', strayed: fieldCss, clean: fieldClean, holds: [],
    markup: '<div class="stack"><label class="field"><span class="field-label">Name</span><input class="field-input" placeholder="Holiday 2026" /><span class="field-help">Anyone with the link can see it.</span></label><label class="field"><span class="field-label">Email</span><input class="field-input" aria-invalid="true" value="nobody@" /><span class="field-error">That isn’t an email address.</span></label></div>' },
  { id: 'checkbox', label: 'Checkbox', file: 'checkbox.css', strayed: checkboxCss, clean: checkboxClean, holds: [],
    markup: '<div class="stack"><label class="checkbox"><input class="checkbox-box" type="checkbox" checked /> Back up every night</label><label class="checkbox"><input class="checkbox-box" type="checkbox" /> Tell me when it’s done</label></div>' },
  { id: 'alert', label: 'Alert', file: 'alert.css', strayed: alertCss, clean: alertClean, holds: ['badge', 'button'],
    markup: '<div class="stack"><div class="alert"><span class="badge">New</span><div><p class="alert-title">Nearly full</p><p class="alert-text">62 of 100 GB used.</p></div><button class="button button-small">Add</button></div><div class="alert alert-danger"><span class="badge">Failed</span><div><p class="alert-title">Backup didn’t finish</p><p class="alert-text">It ran out of space.</p></div><button class="button button-small">Retry</button></div></div>' },
  { id: 'card', label: 'Card', file: 'card.css', strayed: cardCss, clean: cardClean, holds: ['tag', 'badge', 'button'],
    markup: `<div class="card"><div class="card-header"><h2 class="card-title">Storage</h2><span class="badge">Trial</span></div><p class="card-text">Photos, videos and backups, in one place.</p><div class="card-tags"><span class="tag">Photos</span><span class="tag">Videos</span></div><div class="card-footer">${BUTTON}</div></div>` },
  { id: 'modal', label: 'Modal', file: 'modal.css', strayed: modalCss, clean: modalClean, holds: ['text-field', 'checkbox', 'button'],
    markup: '<div class="stage"><div class="modal-backdrop"></div><div class="modal" style="width: calc(100% - 32px)"><h2 class="modal-title">Share a folder</h2><button class="modal-close" aria-label="Close">×</button><label class="field"><span class="field-label">Name</span><input class="field-input" value="Holiday 2026" /></label><label class="checkbox"><input class="checkbox-box" type="checkbox" checked /> Let people add to it</label><div class="modal-actions"><button class="button button-secondary">Cancel</button><button class="button">Share</button></div></div></div>' },
  { id: 'tabs', label: 'Tabs', file: 'tabs.css', strayed: tabsCss, clean: tabsClean, holds: ['badge'],
    markup: '<div><div class="tabs" role="tablist"><button class="tab" role="tab" aria-selected="true">Files <span class="badge">12</span></button><button class="tab" role="tab">Shared</button><button class="tab" role="tab">Trash</button></div><div class="tab-panel">Twelve files, newest first.</div></div>' },
  { id: 'menu', label: 'Menu', file: 'menu.css', strayed: menuCss, clean: menuClean, holds: ['badge'],
    markup: '<ul class="menu"><li class="menu-item" aria-current="true">Rename</li><li class="menu-item">Share <span class="badge badge-info">New</span></li><li class="menu-separator"></li><li class="menu-item menu-item-danger">Delete</li></ul>' },
];

export const KIT: Part[] = PARTS.map((part) => ({ ...part, planted: (key as Record<string, { strays: Planted[] }>)[part.id]!.strays }));

/** The page around a component in a preview, which isn't in the editor. */
export const KIT_LAYOUT = `
  :host { display: block; }
  .page { background: var(--surface-page); box-sizing: border-box; color: var(--text-default);
    font-family: system-ui, sans-serif; padding: var(--space-5); text-align: start; }
  *, ::before, ::after { box-sizing: border-box; }
  .row { align-items: center; display: flex; flex-wrap: wrap; gap: var(--space-3); }
  .stack { display: grid; gap: var(--space-4); }
  .stage { min-height: 330px; position: relative; transform: translateZ(0); }
`;

const tidy = (value: string) => value.toLowerCase().replace(/\s+/g, '');

/** How many of what was planted the findings name. */
export function caught(part: Part, findings: Finding[]): number {
  return part.planted.filter((entry) =>
    findings.some((finding) => {
      if (finding.property !== entry.property || entry.line < finding.line || entry.line > finding.endLine) return false;
      const [a, b] = [tidy(entry.value), tidy(finding.value ?? '')];
      return !b || a.includes(b) || b.includes(a);
    }),
  ).length;
}
