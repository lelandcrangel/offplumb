# Driftwarden

Open-source design-system drift checker.

## Layout

- npm workspaces, Node ≥ 20, TypeScript (NodeNext, ESM), Vitest.
- `packages/core` — `css-vars.ts` loads custom properties per theme selector (follows `@import`, skips rules inside `@media`/`@supports`); `resolve.ts` resolves `var()` chains per theme with fallbacks and cycle detection; `color.ts` does luminance and contrast; `pairs.ts` works out which text sits on which background; `rules/` holds one file per rule; `check.ts` runs them.
- `packages/cli` — `driftwarden check`. Thin; logic belongs in core.
- `examples/pitchfork-ui` — config that runs against `../pitchfork-ui`'s built tokens. PitchforkUI is the real-world test bed: it is now Web Components and has a hand-rolled ancestor of this rule in `scripts/check-token-modes.mjs`.

## Commands

`npm run build`, `npm test`, `npm run check:pitchfork`.

npm 10.9 crashes resolving vitest 4's peers (`Cannot read properties of null (reading 'edgesOut')`). To change dependencies, use `npx npm@11 install`; `npm ci` is fine on either.

## Conventions

- Every rule ships with a fixture that reproduces a real bug and a fixture with the fix.
- Messages say what's wrong, why it matters, and what to use instead, in one plain paragraph.
- American English in code, messages and docs (color, not colour).
- Exceptions go in `allow` with a required `reason`.

## Roadmap

1. Done: pair-aware `theme-static-color`. A static pair drawn the opposite way around from the base theme (light on dark in a light theme: tooltips) is a warning. One drawn the same way around (the neutral badge, dark on light) is the original bug and stays an error, so never skip a pair just because both halves are static.
2. Read Style Dictionary / DTCG JSON directly (incl. `$extensions` dark values) as a second input besides CSS.
3. Code rules: raw colors and off-token values in component styles (CSS, Lit/Stencil `css\`\``, inline styles).
4. Forward-only mode: check only lines a PR adds (`--diff <base>`).
5. `@driftwarden/mcp-server` so agents check their own output; then a GitHub Action.
