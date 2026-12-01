/** What the demo starts from, with nothing wrong with it. */
const THEME = `:root {
  /* The neutral badge */
  --pf-badge-neutral-background: var(--color-semantic-status-neutral-background);
  --pf-badge-neutral-foreground: var(--color-semantic-status-neutral-foreground);

  /* What a status tint is mixed toward */
  --pf-mix-base: var(--color-semantic-background-default);

  /* The meter */
  --pf-meter-bg: var(--color-semantic-background-raised);
  --pf-meter-track-bg: var(--color-semantic-status-neutral-background);
}
`;

const COMPONENT = `.meter {
  background: var(--pf-meter-bg);
  border: 1px solid var(--color-semantic-border-default);
  border-radius: var(--radius-md);
  padding: var(--space-4);
}

.heading {
  color: var(--color-semantic-text-default);
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  line-height: var(--font-line-height-tight);
}

.track {
  background: var(--pf-meter-track-bg);
  border-radius: var(--radius-full);
  margin-top: var(--space-3);
}

.fill {
  background: var(--color-semantic-action-primary);
  border-radius: var(--radius-full);
}
`;

/** Replaces text that has to be there, so a sample can't quietly stop having its mistake. */
const swap = (text: string, ...pairs: [string, string][]) =>
  pairs.reduce((result, [from, to]) => {
    if (!result.includes(from)) throw new Error(`The sample has no "${from}"`);
    return result.replace(from, to);
  }, text);

export interface Sample {
  id: string;
  label: string;
  /** What to look at in the previews. */
  story: string;
  theme: string;
  component: string;
}

export const SAMPLES: Sample[] = [
  {
    id: 'badge',
    label: 'Stuck badge',
    story:
      'The badge uses tokens, and its text is readable. But it names two grays from the palette, and a palette doesn’t change with the theme. Look at it in dark.',
    theme: swap(
      THEME,
      [
        '--pf-badge-neutral-background: var(--color-semantic-status-neutral-background)',
        '--pf-badge-neutral-background: var(--color-gray-100)',
      ],
      [
        '--pf-badge-neutral-foreground: var(--color-semantic-status-neutral-foreground)',
        '--pf-badge-neutral-foreground: var(--color-gray-700)',
      ],
    ),
    component: COMPONENT,
  },
  {
    id: 'tint',
    label: 'Pale tint',
    story:
      'The callout mixes its green toward one shared color, and that color is white in both themes. In dark, the white washes out the green and the text with it.',
    theme: swap(THEME, [
      '--pf-mix-base: var(--color-semantic-background-default)',
      '--pf-mix-base: var(--color-base-white)',
    ]),
    component: COMPONENT,
  },
  {
    id: 'track',
    label: 'Lost track',
    story:
      'The track’s token was picked because its light value matched. In dark it is exactly the card’s color, so the empty part of the meter can’t be seen.',
    theme: swap(THEME, [
      '--pf-meter-track-bg: var(--color-semantic-status-neutral-background)',
      '--pf-meter-track-bg: var(--color-semantic-background-disabled)',
    ]),
    component: COMPONENT,
  },
  {
    id: 'invented',
    label: 'Invented token',
    story:
      'An AI agent wrote a token name that sounds right and doesn’t exist. Nothing complains, and the line does nothing.',
    theme: THEME,
    component: swap(COMPONENT, ['line-height: var(--font-line-height-tight)', 'line-height: var(--line-height-tight)']),
  },
  {
    id: 'scale',
    label: 'Wrong scale',
    story:
      'The padding looks right, because a radius token happens to be the same size. The day someone changes the corners, the spacing changes with them.',
    theme: THEME,
    component: swap(COMPONENT, ['  padding: var(--space-4);', '  padding: 16px var(--radius-md);']),
  },
  {
    id: 'fixed',
    label: 'All fixed',
    story: 'Nothing is wrong here. Change something in either file below and see what happens.',
    theme: THEME,
    component: COMPONENT,
  },
];
