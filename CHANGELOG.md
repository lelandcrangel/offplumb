# Changelog

Until 1.0, a minor version can add rules, so it can find things the one before didn't.

## 0.2.0 (2026-11-30)

- **Fixed:** a stylesheet listed under both `css` and `styles` had none of its styles checked, so a project with one CSS file got a clean result whatever was in it. Now only its tokens are left alone. This can find things 0.1.0 didn't.
- **Fixed:** the tokens in a file that a `css` file imports were reported as values written in.

## 0.1.0 (2026-11-30)

The first release.

- **Aliases:** `theme-static-color` finds color aliases that are the same in every theme, and `theme-collapse` finds backgrounds that differ in one theme and match in another.
- **Component styles:** `raw-color`, `primitive-color`, `wrong-scale`, `off-scale` and `unknown-token`, in CSS, `` css`…` `` templates, JSX `style` objects, HTML, Vue, Svelte and Astro.
- **Tokens:** from CSS custom properties, and from DTCG or Style Dictionary JSON with nothing built first.
- **Only what a change adds:** `offplumb check --diff <base>`, including what a token change breaks elsewhere.
- **GitHub Action:** checks pull requests with nothing to install.
- **MCP server:** lets a coding agent find tokens and check its own work.

Not yet: SCSS, DTCG resolver documents, a `$ref` into another file, and npm packages.
