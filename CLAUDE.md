# Offplumb

Open-source design-system drift checker.

## Layout

- npm workspaces, Node ≥ 20, TypeScript (NodeNext, ESM), Vitest.
- `packages/core` — `css-vars.ts` loads custom properties per theme selector (follows `@import` and nesting, skips rules inside `@media`, takes those in `@supports`); `tokens.ts` reads DTCG and Style Dictionary JSON into the same layers, writing each alias as the `var()` a build would; `diff.ts` reads a git diff and the files as they were (`files.ts` is the view both loaders read through); `check.ts`'s `loadLayers` puts the CSS over them; `resolve.ts` resolves `var()` chains per theme with fallbacks and cycle detection; `color.ts` does luminance and contrast; `pairs.ts` works out which text sits on which background; `styles.ts` reads component styles; `scales.ts` knows which tokens are on which scale and which properties take them; `roles.ts` says what a color is for from its name, for ranking suggestions; `palette.ts` tells a palette color from a token named for a use; `scheme.ts` takes `light-dark()` apart; `rules/theme-static.ts`, `rules/theme-collapse.ts` and `rules/stale-twin.ts` check the tokens, and `rules/styles.ts`, `rules/contrast.ts` and `rules/invalid-color.ts` the components; `themes.ts` tells which rules are about one theme; `check.ts` runs them. `report-html.ts` draws a report as the one page `check --html` writes, with nothing from the project unescaped and nothing loaded from the network. Its Not a problem button collects `allow` entries to copy, since a page opened from disk can't write the config; `exceptionFor` writes each the way the rules compare one, and a test pastes each back in and checks that only its group goes.
- `packages/cli` — `offplumb check` and `offplumb mcp`, and the only package that goes to npm: `build.mjs` bundles core and the MCP server into it, so it has no dependencies. The others are private, because someone already holds the `@offplumb` scope. Thin; logic belongs in core. Its `README.md` is the npm page. `npm run check:package` packs it, installs it with no network and uses it; CI does that on Linux, Windows and macOS.
- `packages/mcp-server` — MCP over stdio; `createServer` is the server without a transport. `packages/action` — the GitHub Action's source, bundled into `/action`. `examples/action` is what CI runs it on.
- `site` — offplumb.com, made with PitchforkUI. `npm run build:site` writes `site/dist`. The demo runs core's rules in the page: `node-shims.mjs` stands in for `node:fs` and `node:path`, and `engine.ts` gives the rules files from memory, so core has to keep reading through a `FileView`. The previews have PitchforkUI's whole CSS in a shadow root, because its `--pf-*` aliases are worked out on `:root` and a nested `data-theme` doesn't change them. Layout goes in `site.css`, which `npm run check:site` checks; tokens go in `tokens.css`. It's on offplumb.com since 2026-11-30, on Hostinger: build it, then deploy `site/dist` there as a static site. `.htaccess` and `robots.txt` are in `site/public`. Nothing is deployed without Leland's OK.
- `site/docs` — the docs at offplumb.com/docs. `pages/` is the writing, in HTML with no skeleton; `changelog.mjs` makes the changelog page from `CHANGELOG.md` as it builds, so keep that file to releases as `## 0.8.3 (2026-12-04)`, paragraphs and `- ` lists; `examples.mjs` has every rule's mistake and fix and a config for each way of keeping themes; `start/` and `fixed/` are the tutorial's project. The build runs all of them through the command and stops if one doesn't do what its page says, if a config has an option that isn't one, or if a link inside the docs goes nowhere, so the docs need `npm run build` first. A change to a rule's messages changes them by itself. A new rule or option needs a page entry.
- `examples/pitchfork-ui` — config that runs against `../pitchfork-ui`'s token sources, with no build. Its built CSS gives the same findings. PitchforkUI is the real-world test bed: it is now Web Components and has a hand-rolled ancestor of this rule in `scripts/check-token-modes.mjs`.

- `examples/systems` — configs for twenty-four other design systems, for clones under `../systems`. Rerun them after changing a rule: they are where most of `conventions.test.ts` comes from, and they are named and laid out nothing like PitchforkUI.

- `accuracy` — how often Offplumb is right, on those systems: `check-browser.mjs` asks Chrome about every fact it states, and `score.mjs` scores it against `key/`, 408 labeled findings. CI runs both. The key flatters: on projects it hadn't seen, 83% on the key was 40%. Judge a change on fresh projects, with the rules frozen and a reader who can't see the severities (`accuracy/README.md`). Change a rule, run both, and record an improvement with `npm run accuracy:score -- --update`. Don't change a label to suit a rule. Its README says what the numbers don't mean.

- `experiments/pages` — a prototype that loads a page in headless Chrome in each theme and compares what's drawn. Its findings are more often right than the rules' on what neither has seen; its README has the numbers. Not in the npm package.

## Commands

`npm run build`, `npm test`, `npm run check:pitchfork`.

npm 10.9 crashes resolving vitest 4's peers (`Cannot read properties of null (reading 'edgesOut')`). To change dependencies, use `npx npm@11 install`; `npm ci` is fine on either.

## Conventions

- Every rule ships with a fixture that reproduces a real bug and a fixture with the fix.
- `examples/kit` is ten components (the site's Try it imports them, and `site/src/samples.test.ts` checks the page finds what the command does) with listed strays and decoys; `npm run kit:score` says what's caught, and CI fails if it gets worse. It's all been looked at, so a better score there isn't proof.
- Offplumb is about straying from the system. A color or a size written by hand where a token has it, an invented token and a token of the wrong kind are errors, whether or not anything looks broken. What may well be meant (a tint, a size or a color no token has) is a warning: on ten unseen apps, readers judged 5 of 47 colors no token has worth fixing (2026-12-02). So are white, black and font weights, which a token often has by chance: right 1 time in 17 and 7 in 16 on fifteen unseen apps (2026-12-03, `accuracy/README.md`). `proven.test.ts` says where the lines are. The key in `accuracy` was labeled for an older question, what visibly breaks, so a lower score there isn't by itself a reason to go quiet.
- Messages say what's wrong, why it matters, and what to use instead, in one plain paragraph.
- American English in code, messages and docs (color, not colour).
- Exceptions go in `allow` with a required `reason`.

## Testing the MCP server

Run it with real agents, not only a client: give the same task to some with it and some without, and compare what they wrote, in every theme. The first time (2026-11-30) the agents with it did worse: `find_token` ranked by value, so one put a track on a card in the same dark color. That is where `roles.ts` and `theme-collapse` come from. Installed natively in Claude Code and never mentioned in the task, both of two agents used it unprompted; one had invented two token names, and `check_changes` caught them. A rule that a token's role must fit its property was tried then and left out: 38 hits on PitchforkUI, nearly all fine.

## Releasing

Same version in every `package.json` and in the MCP server, an entry in `CHANGELOG.md`, `npm test`, push, wait for CI. Then tag `vX.Y.Z`, which never moves, and move `v0` to it, which is what the README tells people to use. The pinned versions in the README and `site/docs/pages/pull-requests.html` (`@v0.X.Y`, `offplumb@0.X.Y`) move with each release. npm publishes from a clean clone of the tag, in `packages/cli`: `npm publish` asks for Leland's approval in the browser, so it runs in a terminal tab he can see, and the version shows up a few minutes later (a `0.0.0-stage` placeholder first). A new rule is a minor version, since it can fail a check that passed.

## Roadmap

1. Done: pair-aware `theme-static-color`. A static pair drawn the opposite way around from the base theme (light on dark in a light theme: tooltips) says nothing. One drawn the same way around (the neutral badge, dark on light) is the original bug and stays an error, so never skip a pair just because both halves are static.
2. Done: reads Style Dictionary and DTCG JSON (`tokens`, `valueAt`, per-theme files). Left for when someone needs it: resolver documents and cross-file `$ref`. A value a theme sets again is a warning, with two guards (primitives, full-copy themes) that keep the badge bug an error in builds that repeat every token per theme.
3. Done: code rules over `styles` (`raw-color`, `primitive-color`, `wrong-scale`, `off-scale`, `unknown-token`). An exact size was an error until 1 of 10 were right on unseen apps; now it's a warning. Scripts are scanned, not parsed, so run-time values are left alone. A file under `css` is checked too when it's also under `styles`, without its tokens (`withoutTokens`): skipping the whole file gave the website a false 0 problems. Left: SCSS.
4. Done: `--diff <base>`. Lines decide for component styles; for tokens it loads them as they were at the base and compares values, and anything on an untouched line is reported only if it isn't found with the old tokens. Judged by replaying PitchforkUI's history, which is how the line-only version's false alarms showed up: do that again after changing it.
5. Done: `@offplumb/mcp-server` (`find_token`, `check_code`, `check_changes`, `check_files`; read-only, and told that exceptions are a person's to make) and the GitHub Action. `action/index.cjs` is the bundle GitHub runs, so commit it with any change to core or the action; CI fails if it's stale. Everything the action prints goes through `commands.ts`, because it quotes code from pull requests.
