# Driftwarden

Catch design-system drift before it ships, whether a person or an AI agent wrote the code.

Token linters catch a hex color where a token belongs. Driftwarden catches the drift they can't see: code where every value is a token and the UI is still wrong.

## The first rule: `theme-static-color`

A color alias that resolves to the same value in every theme. It used a token, so a linter passes it. Its contrast is fine, so an accessibility check passes it too. But it pointed at a primitive instead of a semantic token, and primitives never change between themes, so in dark mode it sits there light.

```
✖ --pf-badge-neutral-background  [theme-static-color]
  packages/tokens/dist/css/theme.css:508
  --pf-badge-neutral-background is #f1f5f9 in every theme. Its chain
  (--pf-badge-neutral-background → --color-gray-100) never reaches a token
  that dark overrides, so it can't follow the theme.
  Did you mean --color-semantic-background-disabled?
```

It works on CSS custom properties, which is what every token pipeline emits (Style Dictionary, Tokens Studio, Figma variables export) and what every framework consumes (Web Components, React, Angular, Vue).

### Static pairs

Some things are meant to look the same in every theme. A tooltip that is light on dark in a light theme was drawn against the page on purpose, and it stays readable when the page turns dark. Driftwarden reports that pair as a warning, which doesn't fail the check.

A neutral badge is a static pair too, but dark on light, like the light page it was drawn for. It only looks right there, so it stays an error. The finding names the other half, because moving just one leaves unreadable text.

A pair is told by its names (`--pf-tooltip-text` on `--pf-tooltip-bg`), with a state such as `-hover` falling back to the plain name. List the rest under `pairs`. A pair with a translucent color, or with less than 3:1 contrast, stays an error, and so does a background where any of the text follows the theme.

## Usage

Driftwarden isn't on npm yet, so run it from a clone of this repo:

```sh
npm ci
npm run build
node packages/cli/dist/index.js check --config path/to/driftwarden.config.json
```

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

- `css` — files declaring tokens and aliases. Relative `@import`s are followed.
- `themes` — the first is the base; the rest override it. A theme is dark if its name says so; otherwise set `"scheme": "dark"`.
- `include` — properties to check. Default: every alias (any property whose value uses `var()`).
- `pairs` — which background a foreground sits on, where the names don't show it. Replaces the names' answer for the foregrounds it matches.
- `allow` — intentional exceptions. Each needs a `reason`, so it explains itself in review.

Exits `1` when there are errors (warnings don't count), so it can gate CI. `--json` prints a machine-readable report with a health score.

## Packages

| Package | What it is |
| --- | --- |
| `@driftwarden/core` | CSS loader, per-theme resolver, rules |
| `driftwarden` | The CLI |

## Develop

```sh
npm install
npm run build
npm test
npm run check:pitchfork   # runs against ../pitchfork-ui's built tokens
```

## License

MIT
