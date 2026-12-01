/** The design system's side of the demo, which the visitor doesn't edit. */
export const THEME_CSS = `:root {
  --pf-badge-neutral-background: var(--color-semantic-status-neutral-background);
  --pf-badge-neutral-foreground: var(--color-semantic-status-neutral-foreground);
  --pf-mix-base: var(--color-semantic-background-default);
}
`;

/** The screen as the system has it. */
export const COMPONENT = `.screen {
  background: var(--color-semantic-background-raised);
  border: 1px solid var(--color-semantic-border-default);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
}

.title {
  color: var(--color-semantic-text-default);
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
}

.size {
  color: var(--color-semantic-text-muted);
  font-size: var(--font-size-sm);
}

.fill {
  background: var(--color-semantic-action-primary);
}

.save {
  background: var(--color-semantic-action-primary);
  border-radius: var(--radius-md);
  color: var(--color-semantic-action-primary-text);
  padding: var(--space-2) var(--space-4);
}
`;

/** Replaces text that has to be there, so a sample can't quietly stop having its mistake. */
const swap = (...pairs: [string, string][]) =>
  pairs.reduce((result, [from, to]) => {
    if (!result.includes(from)) throw new Error(`The sample has no "${from}"`);
    return result.replace(from, to);
  }, COMPONENT);

const RAISED = 'background: var(--color-semantic-background-raised)';
const TITLE = 'color: var(--color-semantic-text-default)';
const MUTED = 'color: var(--color-semantic-text-muted)';
const FILL = '.fill {\n  background: var(--color-semantic-action-primary)';
const SAVE = '.save {\n  background: var(--color-semantic-action-primary)';
const ON_SAVE = 'color: var(--color-semantic-action-primary-text)';

const COLORS: [string, string][] = [
  [RAISED, 'background: white'],
  ['solid var(--color-semantic-border-default)', 'solid #bbb'],
  [TITLE, 'color: black'],
  [MUTED, 'color: #999'],
  [SAVE, '.save {\n  background: #2563eb'],
  [ON_SAVE, 'color: white'],
];
const SIZES: [string, string][] = [
  ['padding: var(--space-4);', 'padding: 12px;'],
  ['font-size: var(--font-size-md)', 'font-size: 18px'],
  ['font-size: var(--font-size-sm)', 'font-size: 12px'],
  ['padding: var(--space-2) var(--space-4)', 'padding: 5px 22px'],
];
const INVENTED: [string, string][] = [[FILL, '.fill {\n  background: var(--color-semantic-primary)']];
const MIXED_UP: [string, string][] = [
  ['border-radius: var(--radius-md)', 'border-radius: var(--space-2)'],
  ['border-radius: var(--radius-lg)', 'border-radius: 2px'],
];

export interface Sample {
  id: string;
  label: string;
  /** What to look at in the previews. */
  story: string;
  component: string;
}

export const SAMPLES: Sample[] = [
  {
    id: 'all',
    label: 'All of it',
    story:
      'White, black and a blue picked by hand. Pixels where there’s a token. A token nobody made, so the bar is empty.',
    component: swap(...COLORS, ...SIZES, ...INVENTED, ...MIXED_UP),
  },
  {
    id: 'colors',
    label: 'Colors by hand',
    story: 'White, black, two grays and a blue, all picked by hand. The system can’t change any of them.',
    component: swap(...COLORS),
  },
  {
    id: 'sizes',
    label: 'Sizes by hand',
    story: '12px and 18px are tokens already. 5px and 22px aren’t sizes the system has.',
    component: swap(...SIZES),
  },
  {
    id: 'invented',
    label: 'Invented token',
    story: 'The name sounds right, as AI agents write them, and nothing has it. The bar gets no color at all.',
    component: swap(...INVENTED),
  },
  {
    id: 'wrong',
    label: 'Wrong token',
    story: 'A spacing token used for a corner. It looks right until someone changes the spacing.',
    component: swap(['border-radius: var(--radius-md)', 'border-radius: var(--space-2)']),
  },
  {
    id: 'fixed',
    label: 'On the system',
    story: 'Every color and size comes from the system, so it changes when the system does.',
    component: COMPONENT,
  },
];
