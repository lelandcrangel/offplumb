# Offplumb

Catch design-system drift before it ships, whether a person or an AI agent wrote the code.

Token linters catch a hex color where a token belongs. Offplumb catches the drift they can't see: code where every value is a token and the UI is still wrong. Try it in your browser at [offplumb.com](https://offplumb.com).

```
✖ --badge-background  [theme-static-color]
  src/theme.css:12
  --badge-background is #f1f5f9 in every theme. Its chain
  (--badge-background → --gray-100) never reaches a token that dark
  overrides, so it can't follow the theme.
  Did you mean --status-neutral-background?
```

## Start

```sh
npm install --save-dev offplumb
```

It needs Node 20 or later, and installs nothing else.

Say where your tokens and components are, in `offplumb.config.json`:

```json
{
  "css": ["src/theme.css"],
  "themes": [
    { "name": "light", "selector": ":root" },
    { "name": "dark", "selector": "[data-theme='dark']" }
  ],
  "styles": ["src/components"]
}
```

Themes can also be a media query, `light-dark()`, files of their own, or design-token JSON. See [your themes](https://offplumb.com/docs/themes/) and [every option](https://offplumb.com/docs/config/).

```sh
npx offplumb check                      # everything
npx offplumb check --diff origin/main   # only what a branch adds
```

It exits `1` when there are errors, so it can gate CI. `--json` prints the whole report.

## What it finds

| Rule | What it finds |
| --- | --- |
| `theme-static-color` | A color alias that is the same in every theme |
| `theme-collapse` | Two backgrounds that are told apart in one theme and the same in another |
| `raw-color` | A color written in |
| `primitive-color` | A palette color used directly |
| `wrong-scale` | A token from the wrong scale, such as a radius used as padding |
| `off-scale` | Spacing, radius, type, duration, easing or shadow written in |
| `unknown-token` | A `var()` that nothing declares |
| `theme-contrast` | Text that can be read on its background in one theme and not in another |
| `stale-twin` | Channels that aren't their color's any more |
| `invalid-color` | A color the browser ignores |

Errors are proven: a name that isn't there, a color that can't be read in some theme, a token of the wrong kind. The rest are warnings, and colors that may be meant to stay the same are only reported on changed lines, or with `--strict`.

It reads CSS, Lit and Stencil templates, React style objects, HTML, Vue, Svelte and Astro, and tokens as CSS custom properties or as DTCG or Style Dictionary JSON. It doesn't read SCSS yet.

## For coding agents

An MCP server, so an agent can find the right token and check its own work. It only reads.

```sh
claude mcp add offplumb -- npx -y offplumb mcp
```

```json
{
  "mcpServers": {
    "offplumb": { "command": "npx", "args": ["-y", "offplumb", "mcp"] }
  }
}
```

## On pull requests

There is a [GitHub Action](https://github.com/lelandcrangel/offplumb#github-action) that needs nothing installed:

```yaml
- uses: actions/checkout@v7
  with:
    fetch-depth: 2
- uses: lelandcrangel/offplumb@v0
```

## License

MIT. What the package bundles is listed in `dist/THIRD_PARTY_LICENSES.txt`.
