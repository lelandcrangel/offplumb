// Every example in the docs. The build runs each through the real rules: the mistake has to be found, and the fix has
// to be clean, or the site isn't built. What the pages say Offplumb prints is what it printed.

const LIGHT_DARK = [
  { name: 'light', selector: ':root' },
  { name: 'dark', selector: "[data-theme='dark']" },
];

/** A small design system the examples use. The pages show only the part that matters. */
const SYSTEM = `
:root {
  --gray-100: #f1f5f9; --gray-400: #94a3b8; --gray-700: #334155; --gray-900: #0f172a; --white: #ffffff;
  --text-default: var(--gray-900); --text-muted: #475569;
  --surface-default: var(--white); --surface-sunken: var(--gray-100);
  --neutral-background: var(--gray-100); --neutral-text: var(--gray-700);
  --action-background: #1d4ed8; --action-text: var(--white);
  --space-1: 4px; --space-2: 8px; --space-4: 16px; --radius-md: 8px; --radius-lg: 12px;
  --font-size-sm: 14px; --font-size-md: 16px; --duration-fast: 120ms; --duration-slow: 300ms;
}
[data-theme='dark'] {
  --text-default: var(--gray-100); --text-muted: var(--gray-400);
  --surface-default: var(--gray-900); --surface-sunken: #1e293b;
  --neutral-background: var(--gray-700); --neutral-text: var(--gray-100);
  --action-background: #a8b1ff;
}
`;

/** One for each rule. `bad` and `good` are what the page shows; `where` is the file they go in. */
export const RULES = [
  {
    id: 'raw-color',
    title: 'A color written out',
    severity: 'Error when a token has that color, or when it goes wrong in a theme. Warning for white and black, which a token often has by chance, for a color only a token for a thing of its own has, such as a callout’s, when no token has it, and for a tint, a gradient, a component’s own variable, or a color that a theme’s own rule changes.',
    where: 'card.css',
    bad: `.card {
  background: #f1f5f9;
  color: var(--text-default);
}`,
    good: `.card {
  background: var(--surface-sunken);
  color: var(--text-default);
}`,
    why: `White, black, a hex or a name: if it isn’t a token, the system can’t change it. Here the text turns light in dark and the background stays light with it.`,
    fix: `Use the token it suggests. A color no token has is a warning, because it’s more often meant than not: the system may be missing a token, or it may be a one-off. If it’s meant to stay, say so in <code>allow</code>.`,
    quiet: `<code>transparent</code>, <code>currentColor</code>, masks, print styles, places where tokens get their values, and projects with no color tokens. Charts, brands and classes named for a color are listed with <code>--strict</code>.`,
  },
  {
    id: 'off-scale',
    title: 'A size written out',
    severity: 'Error when a token has that value, except a font weight, a z-index, a scroll offset, or a size in a file whose sizes are mostly ones no token has. Warning for those, and when none has.',
    where: 'card.css',
    bad: `.card {
  padding: var(--space-4);
  gap: 8px;
  transition: opacity 120ms;
}`,
    good: `.card {
  padding: var(--space-4);
  gap: var(--space-2);
  transition: opacity var(--duration-fast);
}`,
    styles: `.a { padding: var(--space-1); transition: color var(--duration-fast) } .b { margin: var(--space-2) var(--space-4); gap: var(--space-2); transition: color var(--duration-slow) } .c { padding: var(--space-4) }`,
    why: `A token has that exact value, so this is a copy that won’t move with it. A value that no token has, such as <code>11px</code>, isn’t on the system’s scale. Where most of a scale is written out, the command says it once, as a habit, and not for each line.`,
    fix: `Use the token, or the nearest one it names. A size that’s the component’s own business can be allowed.`,
    quiet: `<code>0</code>, 1px hairlines, percentages, <code>em</code>, <code>calc()</code>, positions, widths and heights, negative nudges, and any scale you have no tokens for.`,
  },
  {
    id: 'unknown-token',
    title: 'A token that doesn’t exist',
    severity: 'Error when the name is close to a real one, or has your system’s prefix. Otherwise a warning, since something not listed may set it.',
    where: 'card.css',
    bad: `.card {
  color: var(--text-defalt);
}`,
    good: `.card {
  color: var(--text-default);
}`,
    why: `The browser ignores the line and nothing says so. AI agents invent names like this, and so do people after a rename.`,
    fix: `Use the name it suggests. If a script sets the token, or a package that isn’t installed, list that code under <code>reads</code>.`,
    quiet: `A <code>var()</code> with a fallback, names set anywhere in <code>styles</code> or <code>reads</code>, and names an installed package your project depends on sets, unless they’re a slip of the keys away from a token.`,
  },
  {
    id: 'wrong-scale',
    title: 'The right value from the wrong scale',
    severity: 'Error when the right scale has that value. Otherwise a warning.',
    where: 'card.css',
    bad: `.card {
  padding: var(--radius-md);
}`,
    good: `.card {
  padding: var(--space-2);
}`,
    why: `The radius happens to be 8px, so it looks right. The day someone changes the corners, the spacing changes too. It’s found through an alias as well.`,
    fix: `Use the token it names from the right scale.`,
    quiet: `Tokens whose scale can’t be told from the name. Say what yours are called under <code>scales</code>.`,
  },
  {
    id: 'wrong-role',
    title: 'A token for something else',
    severity: 'Warning',
    where: 'card.css',
    bad: `.card {
  background: var(--border-default);
}`,
    good: `.card {
  background: var(--neutral-background);
}`,
    system: `:root { --border-default: var(--gray-100) } [data-theme='dark'] { --border-default: #475569 }`,
    why: `A border’s color used as a background. It’s the right color today, until borders change.`,
    fix: `Use the token it names, if that’s what this is.`,
    quiet: `Lines drawn with a background, an inverted pair, and colors that no token of the right kind has.`,
  },
  {
    id: 'primitive-color',
    title: 'A palette color used directly',
    severity: 'Error when it can’t be read with the rule’s other color in some theme, or is a pale gray line on a page that turns dark. Warning when there’s a token made for the job. Otherwise it’s reported on changed lines, or with <code>--strict</code>.',
    where: 'card.css',
    bad: `.card {
  background: var(--gray-100);
  color: var(--text-default);
}`,
    good: `.card {
  background: var(--neutral-background);
  color: var(--text-default);
}`,
    why: `It’s a token, but a palette color is the same in every theme. A component needs one named for a use.`,
    fix: `Use a token named for the job. If your palette isn’t named like <code>--gray-100</code>, list it under <code>palette</code>.`,
    quiet: `With no token for the job: both halves of an inverted pair, brands and charts.`,
  },
  {
    id: 'theme-static-color',
    title: 'A color that can’t follow the theme',
    severity: 'Error',
    where: 'theme.css',
    bad: `:root {
  --badge-background: var(--gray-100);
  --badge-text: var(--gray-700);
}`,
    good: `:root {
  --badge-background: var(--neutral-background);
  --badge-text: var(--neutral-text);
}`,
    why: `The badge uses tokens and its text can be read, so a token linter passes it and so does a contrast check. But both tokens are palette colors, and a palette is the same in every theme. In dark, the badge stays a light pill.`,
    fix: `Point it at a token that the dark theme sets. The finding names one with the same light value, where there is one. Where there isn’t, make one: a token named for the job, with a value in each theme. If two halves of a pair are static, move both, since moving one leaves unreadable text.`,
    quiet: `Pairs that were drawn inverted on purpose, such as a dark tooltip on a light page. Text on a brand or status fill. Charts and logos. A color a theme sets again to the same thing, which someone chose.`,
  },
  {
    id: 'theme-collapse',
    title: 'Two backgrounds that become one',
    severity: 'Error when a part is lost on its container. Warning when a state can’t be seen.',
    where: 'theme.css',
    bad: `:root {
  --meter-bg: var(--surface-default);
  --meter-track-bg: var(--surface-disabled);
}`,
    good: `:root {
  --meter-bg: var(--surface-default);
  --meter-track-bg: var(--neutral-background);
}`,
    system: `:root { --surface-disabled: #f1f5f9 } [data-theme='dark'] { --surface-disabled: #0f172a }`,
    shown: `:root               { --surface-disabled: #f1f5f9; }
[data-theme='dark'] { --surface-disabled: #0f172a; }`,
    why: `Both follow the theme, so each is fine alone. In dark they come to the same color and the track vanishes. It happens when a token is picked because its value matched in one theme.`,
    fix: `Use a token named for the job, and look at its value in every theme. <code>find_token</code> shows them all side by side.`,
    quiet: `Parts whose names don’t say which is on which. Names decide: <code>--meter-track-bg</code> sits on <code>--meter-bg</code>.`,
  },
  {
    id: 'theme-contrast',
    isNew: true,
    title: 'Text that can be read in only one theme',
    severity: 'Error where one rule sets both colors and nothing else colors the same thing. Otherwise a warning.',
    where: 'button.css',
    bad: `.button {
  background: var(--action-background);
  color: var(--action-text);
}`,
    good: `.button {
  background: var(--action-background);
  color: var(--surface-default);
}`,
    shown: `:root               { --action-background: #1d4ed8; --action-text: #ffffff; }
[data-theme='dark'] { --action-background: #a8b1ff; }`,
    why: `Each token is fine alone. The button’s background turns pale in dark and its text doesn’t turn dark with it.`,
    fix: `Give the text a value for that theme, or use a token that moves with the background.`,
    quiet: `Disabled things, large shapes with no text, and colors that are just as faint in the theme they were made in. Offplumb isn’t a contrast checker; it compares themes.`,
  },
  {
    id: 'stale-twin',
    isNew: true,
    title: 'Channels that no longer match their color',
    severity: 'Error',
    where: 'theme.css',
    bad: `[data-theme='dark'] {
  --panel: #1e1e1e;
  --panel-rgb: 18, 18, 18;
}`,
    good: `[data-theme='dark'] {
  --panel: #1e1e1e;
  --panel-rgb: 30, 30, 30;
}`,
    system: `:root { --panel: #ffffff; --panel-rgb: 255, 255, 255 }`,
    why: `Someone changed the color and not the copy of its channels. Nothing keeps the two together, and they mostly come apart in one theme.`,
    fix: `Update the channels. Or drop them, and use <code>color-mix()</code> or <code>rgb(from var(--panel) r g b / 50%)</code>.`,
    quiet: `Names that aren’t a color and its channels.`,
  },
  {
    id: 'invalid-color',
    isNew: true,
    title: 'A color the browser ignores',
    severity: 'Error. Warning for a page whose <code>color-scheme</code> never changes.',
    where: 'card.css',
    bad: `.card {
  border-color: rgb(var(--text-default) / 50%);
}`,
    good: `.card {
  border-color: color-mix(in srgb, var(--text-default) 50%, transparent);
}`,
    why: `<code>--text-default</code> is already a color, and <code>rgb()</code> wants channels. The whole line is dropped. Also <code>757575</code> without its <code>#</code>, and opacity without its slash.`,
    fix: `The message says what the browser wanted. Here that’s <code>color-mix()</code>, or a token that holds the channels.`,
    quiet: `Anything the browser accepts.`,
  },
];

const BADGE = '--badge-background: var(--gray-100);';
const PALETTE = '--gray-100: #f1f5f9; --gray-700: #334155;';

/** One for each way a project can keep its themes. Each has the same stuck badge in it, which has to be found. */
export const SETUPS = {
  selector: {
    config: { css: ['src/theme.css'], themes: LIGHT_DARK },
    files: {
      'src/theme.css': `:root {
  --gray-100: #f1f5f9;
  --gray-700: #334155;
  --neutral-background: var(--gray-100);
  --badge-background: var(--gray-100);
}

[data-theme='dark'] {
  --neutral-background: var(--gray-700);
}`,
    },
  },
  class: {
    config: {
      css: ['src/theme.css'],
      themes: [
        { name: 'light', selector: [':root', '.light'] },
        { name: 'dark', selector: '.dark' },
      ],
    },
    files: {
      'src/theme.css': `:root, .light {
  --gray-100: #f1f5f9;
  --gray-700: #334155;
  --neutral-background: var(--gray-100);
  --badge-background: var(--gray-100);
}

.dark {
  --neutral-background: var(--gray-700);
}`,
    },
  },
  media: {
    config: {
      css: ['src/theme.css'],
      themes: [
        { name: 'light', selector: ':root' },
        { name: 'dark', selector: ':root', media: '(prefers-color-scheme: dark)' },
      ],
    },
    files: {
      'src/theme.css': `:root {
  --gray-100: #f1f5f9;
  --gray-700: #334155;
  --neutral-background: var(--gray-100);
  --badge-background: var(--gray-100);
}

@media (prefers-color-scheme: dark) {
  :root {
    --neutral-background: var(--gray-700);
  }
}`,
    },
  },
  both: {
    config: {
      css: ['src/theme.css'],
      themes: [
        { name: 'light', selector: ':root' },
        { name: 'dark', selector: '.dark' },
        { name: 'system-dark', selector: ':root:not(.light)', media: '(prefers-color-scheme: dark)' },
      ],
    },
    files: {
      'src/theme.css': `:root {
  --gray-100: #f1f5f9;
  --gray-700: #334155;
  --neutral-background: var(--gray-100);
  --badge-background: var(--gray-100);
}

.dark {
  --neutral-background: var(--gray-700);
}

@media (prefers-color-scheme: dark) {
  :root:not(.light) {
    --neutral-background: var(--gray-700);
  }
}`,
    },
  },
  lightDark: {
    config: { css: ['src/theme.css'], themes: [{ name: 'light', selector: ':root' }, { name: 'dark' }] },
    files: {
      'src/theme.css': `:root {
  color-scheme: light dark;
  --gray-100: #f1f5f9;
  --gray-700: #334155;
  --neutral-background: light-dark(var(--gray-100), var(--gray-700));
  --badge-background: var(--gray-100);
}`,
    },
  },
  files: {
    config: {
      css: ['src/base.css'],
      themes: [
        { name: 'light', selector: ':root', css: ['src/light.css'] },
        { name: 'dark', selector: ':root', css: ['src/dark.css'] },
      ],
    },
    files: {
      'src/base.css': `:root {\n  ${PALETTE.replace('; ', ';\n  ')}\n  ${BADGE}\n}`,
      'src/light.css': `:root {\n  --neutral-background: var(--gray-100);\n}`,
      'src/dark.css': `:root {\n  --neutral-background: var(--gray-700);\n}`,
    },
  },
  tokens: {
    config: {
      tokens: ['src/tokens'],
      themes: [{ name: 'light' }, { name: 'dark', valueAt: ['$extensions', 'mode', 'dark'] }],
    },
    files: {
      'src/tokens/color.json': `{
  "gray": {
    "100": { "$type": "color", "$value": "#f1f5f9" },
    "700": { "$type": "color", "$value": "#334155" }
  },
  "neutral": {
    "background": {
      "$type": "color",
      "$value": "{gray.100}",
      "$extensions": { "mode": { "dark": "{gray.700}" } }
    }
  },
  "badge": {
    "background": { "$type": "color", "$value": "{gray.100}" }
  }
}`,
    },
  },
  tokenFiles: {
    config: {
      tokens: ['tokens/base.json'],
      themes: [
        { name: 'light', tokens: ['tokens/light.json'] },
        { name: 'dark', tokens: ['tokens/dark.json'] },
      ],
    },
    files: {
      'tokens/base.json': `{
  "gray": {
    "100": { "$type": "color", "$value": "#f1f5f9" },
    "700": { "$type": "color", "$value": "#334155" }
  },
  "badge": {
    "background": { "$type": "color", "$value": "{gray.100}" }
  }
}`,
      'tokens/light.json': `{
  "neutral": { "background": { "$type": "color", "$value": "{gray.100}" } }
}`,
      'tokens/dark.json': `{
  "neutral": { "background": { "$type": "color", "$value": "{gray.700}" } }
}`,
    },
  },
};

export { LIGHT_DARK, SYSTEM };
