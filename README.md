# Offplumb

You built a system. Code strays from it. Offplumb finds where, whether a person or an AI agent wrote the code.

Try it in your browser at [offplumb.com](https://offplumb.com), and read [the docs](https://offplumb.com/docs/).

It's an alpha. If it flags something that's fine, misses something, or confuses you, [open an issue](https://github.com/lelandcrangel/offplumb/issues/new/choose): there's a short form for each.

If you work on a design system, [answer twelve questions](https://docs.google.com/forms/d/e/1FAIpQLSfwwygq8guR-IgwccWA3TXJuZnVWJh4CkRc97OOwkIspICrhA/viewform) about how your team keeps UI on it. It takes about four minutes, you can stay anonymous, and the answers decide what Offplumb does next.

Offplumb finds where code strays from a design system: colors and sizes written by hand, tokens that don't exist, and tokens used for the wrong thing. White and black count, and so does `12px` where a token has that value.

The rules for that are under [Rules for component styles](#rules-for-component-styles). It also checks the tokens themselves, in every theme.

## `theme-static-color`

A color alias that resolves to the same value in every theme. It used a token, so a linter passes it. Its contrast is fine, so an accessibility check passes it too. But it pointed at a primitive instead of a semantic token, and primitives never change between themes, so in dark mode it sits there light.

```
✖ --pf-badge-neutral-background  [theme-static-color]
  packages/tokens/dist/css/theme.css:508
  --pf-badge-neutral-background is #f1f5f9 in every theme. Its chain
  (--pf-badge-neutral-background → --color-gray-100) never reaches a token
  that dark overrides, so it can't follow the theme.
  Did you mean --color-semantic-background-disabled?
```

It reads CSS custom properties, which is what every token pipeline emits and what every framework consumes (Web Components, React, Angular, Vue). It also reads the design tokens themselves, in DTCG or Style Dictionary JSON, so nothing has to be built first.

### Static pairs

Some things are meant to look the same in every theme. A tooltip that is light on dark in a light theme was drawn against the page on purpose, and it stays readable when the page turns dark. So Offplumb says nothing about it, or about text on any fill that isn't the page's color.

A neutral badge is a static pair too, but dark on light, like the light page it was drawn for. It only looks right there, so it's an error. The finding names the other half, because moving just one leaves unreadable text.

A pair is told by its names (`--pf-tooltip-text` on `--pf-tooltip-bg`), with a state such as `-hover` falling back to the plain name. List the rest under `pairs`. Where only one half follows the theme, the contrast in each theme decides. A token that a theme leaves out while it sets others like it is a warning.

An error is proven: text that can't be read in a theme, or a surface or text made for the base theme that stays that way. A color that may be meant to stay is a warning or isn't reported: a brand's, a chart's, one that can be told from a light page and a dark one, or a tint over whatever is there.

### Values a theme sets again

When a theme sets an alias to the same thing the base does, as with white text on an action color, someone chose it, so it isn't reported. The exception is a light surface that a dark theme repeats, which is a warning; allowing the one token that sets it covers everything that uses it. Two cases don't count: a primitive, which is expected to be the same everywhere, and a theme that is mostly a copy of the base.

## `theme-collapse`

Two of a component's backgrounds that are told apart in one theme and are the same color in another: a meter's track that becomes its card's color in dark mode, or a hover that becomes the resting color. Both follow the theme, so each is fine alone. It happens when a token is picked for its value in one theme. A part lost on its container is an error, and a state that can't be seen is a warning. Which background sits on which comes from the names: `--pf-meter-track-bg` is on `--pf-meter-bg`.

## `stale-twin`

A color's channels that aren't the color's any more: `--bg-rgb: 18, 18, 18` beside `--bg: #1e1e1e`. Nothing keeps the two together, and they mostly come apart in one theme.

## Suggestions

A suggested token has the right value and a name that fits. A border token with a background's color is left out, and so is one for a state such as `disabled`: they match today, and may not in the next theme.

## Rules for component styles

List your components under `styles` and their values are checked against the tokens: CSS files, `` css`…` `` templates (Lit, Stencil), JSX `style` objects, and styles in HTML, Vue, Svelte and Astro.

| Rule | What it finds | Severity |
| --- | --- | --- |
| `raw-color` | A color written in: `color: #334155` | Error when a token has the color, or when it goes wrong in a theme. Warning for white and black, which a token often has by chance, for a color only a token for a thing of its own has (a callout's, the footer's), when no token has it, and for a tint, a gradient, a component's own variable, or a color a theme's own rule changes. A chart's, a brand's, or a class named for a color is a warning on changed lines, or with `--strict` |
| `primitive-color` | A token that is the same in every theme, used directly: `background: var(--color-gray-100)` | Error when it can't be read with the rule's other color in some theme, or is a pale gray line on a page that turns dark. Warning when there is a token made for the job. Otherwise a warning on changed lines, or with `--strict` |
| `wrong-scale` | A token from the wrong scale: `padding: var(--radius-md)`, also through an alias. The value may be right today, until that scale changes | Error when the right scale has that value, otherwise a warning |
| `wrong-role` | A token for something else: `background: var(--border-default)`, where a background token has that color | Warning |
| `off-scale` | Spacing, radius, font size, weight, line height, duration, easing or shadow written in | Error when a token has that value, except a font weight, a z-index, a scroll offset, or a size in a file whose sizes are mostly ones no token has. Warning for those, and when none has, with the nearest. Where most of a scale's values are written in, the command says it once, as a habit |
| `unknown-token` | A `var()` that nothing declares and that has no fallback | Error when it's close to one that is declared, when it has the prefix nearly all your tokens have and the scripts are read too, or when only another theme sets it. Otherwise a warning: something that isn't listed may set it |
| `theme-contrast` | Text that can be read on its background in one theme and not in another, where each is a token that's fine alone: in one rule, in two for one selector, or in a state that takes one of them from the element. Also a state that looks like the thing itself in one theme, and a color that can't be read on any of a theme's surfaces | Error where one rule says both and no other selector colors the same thing. Otherwise a warning |
| `invalid-color` | A color the browser ignores: `757575` without its `#`, a quoted keyword, `rgb(var(--x) / 0.5)` where `--x` is a color already, opacity without its slash. Also a page whose `color-scheme` never changes | Error. A warning for `color-scheme` |

They stay quiet about `transparent` and `currentColor`, print styles, and the places where tokens get their values. And about things that aren't a step on a scale: negative nudges, a size of a component's own, `0`, a 1px hairline, `line-height: 1`, percentages and `em`, math in `calc()`, positions and sizes, a color in a mask, a `var()` fallback, and anything under `prefers-reduced-motion`. A `stylelint-disable` comment is taken as a decision. A scale with no tokens, or one size, isn't checked.

## Usage

Install it from npm. It needs Node 20 or later. [Start](https://offplumb.com/docs/) goes through it step by step.

```sh
npm install -g offplumb
```

Or run it once without installing: `npx offplumb check`.

On Docusaurus, VitePress, Starlight or Mantine, `offplumb init` writes the config. It reads your framework's own config for the stylesheets and the theme selectors, and the tokens from the version you have installed. On Mantine it lists the files that hand Mantine a theme in JavaScript too, so the check knows the colors, spacing steps and sizes Mantine sets from it when the page runs. It writes one config for each site it finds, and says what it couldn't see.

Otherwise, write `offplumb.config.json` yourself:

```json
{
  "css": ["dist/css/theme.css"],
  "themes": [
    { "name": "light", "selector": ":root" },
    { "name": "dark", "selector": "[data-theme='dark']" }
  ],
  "include": ["--pf-*"],
  "pairs": [
    { "foreground": "--pf-code-snippet-*", "background": "--pf-code-snippet-bg" }
  ],
  "allow": [
    { "name": "--pf-tooltip-*", "reason": "Tooltips are dark in both themes by design" }
  ]
}
```

- `css` — the files that declare your tokens: CSS, or a script's `` css`…` `` or a component's `<style>`. Imports are followed. A script that hands Mantine a theme, with `createTheme`, on `MantineProvider` or in a `cssVariablesResolver`, declares what Mantine sets from it: `colors: { ink: [...] }` is `--mantine-color-ink-0` to `-9`. List it after Mantine's stylesheet. Values worked out when the page runs, like generated colors, declare their names only.
- `tokens` — design-token JSON, as files or directories. Use it with `css`, or instead of it. Where both declare a name, the CSS wins.
- `tokenPrefix` — the prefix your build puts on token names.
- `themes` — the first is the base; the rest override it. A theme is dark if its name says so; otherwise set `"scheme": "dark"`.
  - `selector` — where the CSS declares the theme, however it's quoted, with or without `:root`. A list, if it's in more than one place: `[":root", ".light"]`.
  - `media` — the media query that declares it: `(prefers-color-scheme: dark)`. It goes for every selector in that theme.
  - `css` — CSS files that are only for this theme, where themes are separate files.
  - Tokens written with `light-dark()` need none of these: `{ "name": "dark" }` takes the dark side.
  - `valueAt` — where each token keeps this theme's value, as a key or a path of keys.
  - `tokens` — token files that hold this theme's values.
- `include` — properties the theme rule checks. Default: every alias (any property whose value uses `var()`), other than a package's in `node_modules`, which aren't yours to fix.
- `styles` — component styles to check, as files or directories. Tests, stories, `dist` and `node_modules` are skipped. A file can be under `css` too, as when one stylesheet has everything: its tokens are left alone, and the rest of it is checked. Custom properties in a rule that sets nothing else count as tokens.
- `scales` — the names of the tokens on a scale, where the usual ones don't fit: `{ "space": ["--gutter-*"] }`. Tokens that all start with one prefix (`--wa-space-s`) are found without it. The scales are `space`, `radius`, `fontSize`, `iconSize`, `fontWeight`, `lineHeight`, `duration`, `easing`, `shadow` and `zIndex`.
- `reads` — other code that sets custom properties, such as your scripts if `styles` is only CSS. It's read for their names and not checked. The installed packages your project depends on are read already.
- `palette` — names or patterns of palette colors that aren't named as `--gray-100` or `--black` are. A component should use a token named for a purpose instead.
- `rem` — how many pixels a rem is. Default: 16.
- `pairs` — which background a foreground sits on, where the names don't show it. Replaces the names' answer for the foregrounds it matches.
- `allow` — intentional exceptions, by `name` (a token), `rule`, `file`, `value`, or any of them together. Each needs a `reason`, so it explains itself in review.

Exits `1` when there are errors (warnings don't count), so it can gate CI. `--json` prints a machine-readable report with a health score. `--html report.html` also writes the report as one page to open in a browser, with each theme's value as a swatch and every place linked to your editor, to search or narrow to a rule or a file. Its Not a problem button asks why, and collects `allow` entries with their reasons to paste into the config.

### Only what a change adds

```sh
offplumb check --diff origin/main
```

Reports what the branch is responsible for and leaves the rest, so an old codebase can turn it on without cleaning up first. It compares with where the branch started, and counts uncommitted and new files too. It reports:

- a component style on a line that was added or changed
- a token or alias whose value changed; moving or reformatting one doesn't count
- anything that broke elsewhere because a token changed or went away, with the token's name

A value already written in isn't blamed on a pull request that gives it a token.

In CI, fetch the whole history (`fetch-depth: 0`), so there is a commit to compare with. List sources rather than build output: git doesn't track `dist`, so a diff can't show what changed in it. Git decides which lines changed, so when two similar blocks change at once it can count one that only shifted.

### Token files

Neither token format says how a theme is stored, so the config does. Kept on each token:

```json
{
  "tokens": ["src/tokens"],
  "themes": [
    { "name": "light" },
    { "name": "dark", "valueAt": ["$extensions", "mode", "dark"] }
  ]
}
```

Kept in a file of its own:

```json
{
  "tokens": ["tokens/primitives.json"],
  "themes": [
    { "name": "light", "tokens": ["tokens/light.json"] },
    { "name": "dark", "tokens": ["tokens/dark.json"] }
  ]
}
```

Names follow Style Dictionary's `name/kebab`: `color.action.primaryHover` is `--color-action-primary-hover`. Aliases (`{color.gray.100}`), `$ref` within a file, `$extends`, `$root` and color objects are supported. A reference to a missing token, a cycle, or two tokens with one name stops the check and says where. Resolver documents and a `$ref` into another file aren't supported yet.

## For coding agents

`offplumb mcp` is an MCP server, so an agent can check its own work while it writes:

```sh
claude mcp add offplumb -- npx -y offplumb mcp
```

Or in any client's MCP config:

```json
{
  "mcpServers": {
    "offplumb": {
      "command": "npx",
      "args": ["-y", "offplumb", "mcp"]
    }
  }
}
```

It finds `offplumb.config.json` in the directory it starts in or above it, or takes `--config`. It only reads.

| Tool | What it does |
| --- | --- |
| `find_token` | Finds the token for a value, a property or a name |
| `check_code` | Checks code before it's written to disk |
| `check_changes` | Checks uncommitted work, or a whole branch |
| `check_files` | Checks whole files |

## GitHub Action

```yaml
on: pull_request

permissions:
  contents: read

jobs:
  offplumb:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 2
      - uses: lelandcrangel/offplumb@v0
```

It checks what the pull request adds, marks the lines, writes a summary, and fails on errors. It needs no token and no install. `@v0` follows the latest 0.x release, which can add rules. Use `@v0.8.3`, or a commit, to stay put. The [changelog](CHANGELOG.md) says what's in each.

| Input | Default | |
| --- | --- | --- |
| `config` | `offplumb.config.json` | The config file |
| `base` | | What to compare with. A pull request is compared with its base and a push with the commit before it. `none` checks everything |
| `fail-on` | `error` | `error`, `warning` or `never` |
| `working-directory` | `.` | Where the config is |

Its outputs are `errors`, `warnings` and `report`, the whole report as JSON.

## Packages

| Package | What it is |
| --- | --- |
| `@offplumb/core` | CSS, token and style readers, per-theme resolver, rules |
| `offplumb` | The CLI |
| `@offplumb/mcp-server` | The MCP server |
| `@offplumb/action` | The source of the GitHub Action, bundled into `/action` |

## Develop

```sh
npm install
npm run build
npm test   # builds first
npm run check:pitchfork   # runs against ../pitchfork-ui's token sources
```

## License

MIT
