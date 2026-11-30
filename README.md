# Driftwarden

Catch design-system drift before it ships, whether a person or an AI agent wrote the code.

Token linters catch a hex colour where a token belongs. Driftwarden catches the drift they can't see: code where every value is a token and the UI is still wrong.

## The first rule: `theme-static-color`

A colour alias that resolves to the same value in every theme. It used a token, so a linter passes it. Its contrast is fine, so an accessibility check passes it too. But it pointed at a primitive instead of a semantic token, and primitives never change between themes, so in dark mode it sits there light.

```
✖ --pf-badge-neutral-background  [theme-static-color]
  packages/tokens/dist/css/theme.css:508
  --pf-badge-neutral-background is #f1f5f9 in every theme. Its chain
  (--pf-badge-neutral-background → --color-gray-100) never reaches a token
  that dark overrides, so it can't follow the theme.
  Did you mean --color-semantic-background-disabled?
```

It works on CSS custom properties, which is what every token pipeline emits (Style Dictionary, Tokens Studio, Figma variables export) and what every framework consumes (Web Components, React, Angular, Vue).

## Usage

```sh
npx driftwarden check --config driftwarden.config.json
```

```json
{
  "css": ["dist/css/theme.css"],
  "themes": [
    { "name": "light", "selector": ":root" },
    { "name": "dark", "selector": "[data-theme='dark']" }
  ],
  "include": ["--pf-*"],
  "allow": [
    { "name": "--pf-tooltip-*", "reason": "Tooltips are dark in both themes by design" }
  ]
}
```

- `css` — files declaring tokens and aliases. Relative `@import`s are followed.
- `themes` — the first is the base; the rest override it.
- `include` — properties to check. Default: every alias (any property whose value uses `var()`).
- `allow` — intentional exceptions. Each needs a `reason`, so it explains itself in review.

Exits `1` when there are problems, so it can gate CI. `--json` prints a machine-readable report with a health score.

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
