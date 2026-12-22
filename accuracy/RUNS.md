# Every run

Each test of how often Offplumb is right, in order, with the build it ran and where its data is. What each one found and what came of it is in the [README](README.md); this is the list. Add a row in the same commit as the write-up.

The data folders are in `offplumb-rounds`, next to this repository, and aren't published: they hold clones of other people's projects and the readers' labels.

## Fresh rounds

Projects no round had seen, with the rules left alone and a reader who couldn't see the severities. These are the only runs that count as evidence. "Before" is the build before the change, run on the same projects.

| # | Date | Data | Rules | Before | Projects | Errors right | Before | Warnings right |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-01 | `held` | before [ac95e0c] | | 5: gitea, linkding, miniflux, pdf.js, Firefox | 4 of 55 | | 6 of 36 |
| 2 | 2026-12-01 | | before [ac95e0c] | | 10 apps on Mantine, Shoelace, Web Awesome and others | 3 of 4 causes | | 14 of 51 |
| 3 | 2026-12-01 | | before [ac95e0c] | | 8 more on the same kinds | 6 of 15 causes | | 11 of 37 |
| 4 | 2026-12-02 | `unseen` | 0.8.0 | | 5: tldraw, qBittorrent, Docmost, VueUse, Biome | 27 of 55 | | 6 of 41 |
| 5 | 2026-12-02 | `unseen2` | [cf4bc25] | | 5: The Lounge, Casper, Prettier, Radix, Vite | 7 of 46 | | |
| 6 | 2026-12-03 | `unseen3` | 0.8.1 | | 5: Medplum, playwright.dev, Jest, Pinia, SST | 17 of 35 | | 8 of 33 |
| 7 | 2026-12-03 | `unseen4` | 0.8.2 and [abbafdf] | | 10, configs from `init` from here on | 13 of 26 | | 10 of 63 |
| 8 | 2026-12-03 | `unseen5` | [eb8492d] | [30f25a6] | 20 | 21 of 25 | 22 of 30 | 21 of 90 |
| 9 | 2026-12-03 | `unseen6` | [a4d1f11] | [19ef7cb] | 18, installed from here on | 21 of 37 | 21 of 41 | 6 of 53 |
| 10 | 2026-12-04 | `unseen7` | [88b3c3d] | [44de272] | 23 | 35 of 73 | only Elysia differed | 18 of 107 |
| 11 | 2026-12-04 | `unseen8` | [c6b9b72] | [141cdd2] | 21 | 16 of 62 | 20 of 79 | 14 of 113 |
| 12 | 2026-12-04 | `unseen9` | [97e9413] | [a821323] | 16 Mantine apps with themes | 102 of 192 | 81 of 203 | 20 of 134 |
| 13 | 2026-12-04 | `unseen10` | [f1b4515] | [0f8dff5] | 24, 18 with findings | 52 of 92 | same errors | 20 of 116 |
| 14 | 2026-12-05 | `unseen11` | [596e3cb] | 0.8.4 | 24, 16 with findings | 45 of 73 | 45 of 75 | 14 of 100 |
| 15 | 2026-12-05 | `unseen12` | [74e64a0] | [c69dd59] | 24, 22 with findings | 57 of 101 | 57 of 101 | 19 of 128 |
| 16 | 2026-12-06 | `unseen13` | [8022c68] | [13e62ec] | 24, 19 with findings, 1 crashed | 71 of 107 | same findings | 14 of 120 |
| 17 | 2026-12-06 | `unseen14` | [4750b40] | [13e62ec] | 24, 17 with findings | 46 of 88 | same findings | 7 of 93 |
| 18 | 2026-12-07 | `unseen15` | [cde51f0] | [34453f1] | 24, 19 with findings, 1 crashed | 47 of 124 | same findings | 8 of 110 |
| 19 | 2026-12-07 | `unseen16` | 0.8.5 ([95aaad8]) | [040d20e] | 13, 9 with findings | 20 of 33 | same findings | 8 of 54 |
| 20 | 2026-12-09 | `unseen17` | [eb0f22e] | 0.8.5 ([b4c45e1]) | 24, 23 with findings | 38 of 82 | 38 of 83 | 12 of 130 |
| 21 | 2026-12-09 | `unseen18` | [4681f51] | [5617191] | 24, all with findings | 57 of 122 | 3 of 39 drawn from the errors only it had | 11 of 144 |
| 22 | 2026-12-17 | `unseen19` | [5d8102d] | [dc29032] | 24, 23 with findings | 69 of 164 | 4 of 46 drawn from the errors only it had | 21 of 169 |
| 23 | 2026-12-17 | `unseen20` | [9f9717a] | [a95fc89] | 23, 22 checked | 29 of 95 | 1 of 18 drawn from the errors only it had | 18 of 149 |
| 24 | 2026-12-21 | `unseen21` | [c567dd4] | [e28c43c] | 33 (24 drawn, 9 added), 30 with findings | 20 of 97 | 1 of 30 drawn from the findings only it had (1 error, wrong) | 9 of 174 |
| 25 | 2026-12-22 | `unseen22` | [61a162d] | [65c3e00] | 33 (24 drawn, 9 added), 31 with findings | 37 of 73 | 4 of 21 drawn from the errors only it had | 12 of 174 |

Rounds 1 to 3 were judged in groups of the same cause, and their data from before `offplumb-rounds` existed wasn't all kept.

Round 19 was the first run by the agents in `.claude/agents`: blind `offplumb-reviewer` agents judged it, held by a hook to the sample and the projects' source, and `accuracy/round-score.mjs` scored it. The two builds reported the same findings everywhere.

In round 18 the two builds reported the same findings everywhere: of [e2eec5b]'s fixes only `init` leaving out a test fixture came up, in Cadara, and it changed no finding. The emails picked for it had no findings under either build. Paideia stopped the check under both on a stylesheet URL ending in `.css` written as a template string.

In round 17 the two builds again reported the same findings everywhere: neither [8022c68]'s nor [4750b40]'s fixes came up. MedBrains' Mantine apps, the second config `init` wrote for it, were checked and judged apart (5 of 10 errors right) and aren't in the row.

In round 16 the two builds reported the same findings in every project: none of [8022c68]'s fixes came up. Excalimate stopped the check under both with a stack overflow in the contrast rule.

In round 15 the build before had 50 more warnings, all names a package sets as the page runs. One reader judged 15 of them, and all 15 were false.

## Re-counts

The same judged findings counted again under a change. They say what a change does to findings it was made from, so they aren't evidence; a re-count promised 41 of 50 once, and the fresh round after it got 13 of 26.

| Date | Data | Change | On | Errors right |
| --- | --- | --- | --- | --- |
| 2026-12-02 | | [7bae4da] a color no token has is a warning | rounds 4 and 5 | 33 of 84 → 28 of 36 |
| 2026-12-03 | | [b15df85] white, black and weights are warnings | round 6 | 17 of 35 → 15 of 20 |
| 2026-12-03 | | [abbafdf] a pale line on a dark page is an error | rounds 4 to 6 | 51 of 135 → 41 of 50 |
| 2026-12-03 | `pkgnames` | [b917cc9] names a package sets aren't unknown | 7 installed projects from earlier rounds | development check |
| 2026-12-03 | `unseen6/init2` | [88b3c3d] the configs `init` got wrong | round 9 | 21 of 37 → 21 of 29 |
| 2026-12-04 | `sizes` | [c6b9b72] a size in a file with a scale of its own is a warning | every judged size error | 50 of 78 → 48 of 66 |
| 2026-12-04 | `themes` | [b511113] Mantine themes in JavaScript are read | round 11's ten Mantine apps | 11 of 54 → 11 of 31 |
| 2026-12-04 | `dead` | [f1b4515] findings in rules that never apply are set aside | round 12, cloned again | 102 of 192 → 98 of 173 |
| 2026-12-04 | `dead` | [8b36a63] a class a package builds from its start counts | round 12 | set-asides unchanged (24) |
| 2026-12-05 | `dead`, `unseen10` | [4e14f61] a CSS module's classes looked for where it's imported | rounds 12 and 13 | 98 of 173 → 97 of 172; 52 of 92 → 52 of 91 |
| 2026-12-05 | `scales` | [596e3cb] a size is a warning where the project never uses its scale | rounds 12 and 13 | 97 of 172 → 93 of 158; 52 of 91 → 52 of 83 |
| 2026-12-05 | `pkgtheme` | [74e64a0] a Mantine theme from a package of the project's own | the 40 projects of rounds 13 and 14 | 10 judged findings changed, all judged wrong before |
| 2026-12-06 | `fixes13` | [8022c68] `as const` tables, `Object.fromEntries` palettes, emails and stand-alone pages set aside | rounds 12 to 15, 81 projects | 85 of 142 → 85 of 137; 57 of 101 → 56 of 89; the rest unchanged; new-only errors 16 of 19 right |
| 2026-12-06 | `fixes14` | [4750b40] a property set to itself no longer stops the check; pages with only their own variables set aside | rounds 12, 15 and 16, 59 projects | 71 of 107 → 71 of 105 in round 16, the rest unchanged; Excalimate checked, its one error judged false |
| 2026-12-06 | `fixes15` | [e2eec5b] React emails set aside; `createTheme` under another name and `export *` read; test mocks left out by `init` | rounds 12, 16 and 17, 64 projects | 45 of 87 → 45 of 78 in round 17, the rest unchanged; MedBrains' apps 43 → 99 errors, 7 of 9 judged right |
| 2026-12-07 | `fixes16` | [18c4f61] a URL ending in `.css` no longer stops the check; a VitePress theme package read; `init` keeps to the code that uses Mantine | rounds 12, 17 and 18, 64 projects | 47 of 124 → 45 of 88 in round 18, the rest unchanged; Paideia checked, 7 of 10 judged right |
| 2026-12-09 | `fixes19` | [2f465b3] a size in a file that uses none of the system's tokens is a warning; `global-error.tsx` set aside; `init` checks light-only Mantine apps in light | rounds 12 and 17 to 20, 84 projects | 232 of 414 → 226 of 382; round 20 38 of 82 → 36 of 76 |
| 2026-12-16 | `numprops`, `numfix` | [f511e34] a stylesheet's size is a warning in a project that gives components numbers at least as often as steps | rounds 12 and 17 to 21, 98 projects (installs for 11 more were gone) | 270 of 475 → 264 of 444; round 21 46 of 95 → 44 of 87 |
| 2026-12-17 | `codesizes`, `lhfix` | [5d4e6a7] a line height equal only to a package's token is a warning | 32 projects from rounds 12 and 17 to 22 with judged line-height errors | size errors 214 of 447 → 209 of 400; round 22 69 of 164 → 69 of 151 |
| 2026-12-18 | `unrendered` | [d4ac2de] code nothing renders set aside; an id's built name isn't a class prefix | 70 installed configs from rounds 12 and 17 to 23 | round 23 29 of 95 → 29 of 71; round 22 69 of 164 → 69 of 163 |
| 2026-12-22 | `sizefix` | [61a162d] a size is a warning on a step the project uses less often than it writes the value, in a scrollbar's rule, or as a radius that makes a circle or a pill | all 103 installed configs of rounds 12 and 17 to 24 | size errors 121 of 314 → 115 of 241; round 24 20 of 97 → 20 of 63 |
| 2026-12-22 | `themepick` | [3c9493d] a theme picked as the page runs declares its colors; a tsconfig's `extends` and `references` are followed for an alias | all 136 installed configs of rounds 12 and 17 to 25 | errors 1,759 → 1,697, all in one project; round 25 37 of 73 → 37 of 65 |
| 2026-12-07 | `unseen16/fixer`, `unseen16/recount-lead`, `fixes17` | [6b2871e] a file in a Next.js route whose layouts never load the system is set aside; made by the `offplumb-fixer` agent | round 19, and rounds 12, 17 and 18 (52 projects) | 20 of 33 → 20 of 31 in round 19, one warning judged right lost; the rest unchanged |
| 2026-12-07 | `unseen16/fix18`, `fixes18` | [6991d5b] TypeScript's `declare module '*.css'` no longer keeps unimported stylesheets from being set aside; made by hand, following `offplumb-fixer.md` | round 19, and rounds 12, 17 and 18 (44 projects) | 20 of 31 → 20 of 30 in round 19 (20 of 33 → 20 of 30 against the round); 69 of 107 → 68 of 106 in round 12, feishin-1 (drift, in a stylesheet nothing loads) lost; rounds 17 and 18 unchanged |

## What it misses

Problems a reader found by hand in the source, and how many the rules report. The last two lists were sealed until the rules were left alone.

| Date | Data | List | Reported at first | After the list was opened |
| --- | --- | --- | --- | --- |
| 2026-12-01 | | 12 in 30 app files | 0 | 6 |
| 2026-12-01 | | 94 in 56 files of ten projects | 11 | 35 |
| 2026-12-01 | | 55 in 56 files of eleven projects, sealed | 1 | 17 |
| 2026-12-01 | `held2` | 34 in 39 files of JupyterLab, Trilium, FreeTube and CyberChef, sealed | 1, or 6 with `--strict` | 4, or 9 with `--strict` |

## Checks CI runs on every push

On Linux, Windows and macOS, with the history in [GitHub Actions](https://github.com/lelandcrangel/offplumb/actions):

- **The test suite:** 430 tests in 19 files at [e2eec5b].
- **The answer key:** 408 labeled findings in `key/`, scored by `score.mjs` against `scores.json`. Errors right went 66% of 61 → 76% of 50 ([7bae4da]) → 90% of 40 ([b15df85]) → 88% of 41 ([abbafdf]), and has held since.
- **Chrome's facts:** `check-browser.mjs` against `known-differences.json`.
- **The kit:** 68 listed strays in `examples/kit`. 38 caught at first ([85611dc]), 54 since 0.8.0.
- **The package:** packed, installed with no network, and run.

## Other runs

| Date | What | Where it's written up |
| --- | --- | --- |
| 2026-11-30 | The MCP server with real agents, some with it and some without | `CLAUDE.md`, Testing the MCP server |
| 2026-12-01 | Pages loaded in headless Chrome in each theme | `experiments/pages/README.md` |
| 2026-12-22 | `sizekinds`: all 314 judged size errors still errors (rounds 12 and 17 to 24, 72 projects), tagged by where the token is declared and how often the project uses the step. Nothing changed | [README](README.md), Size errors, by how often the project uses the step |

[ac95e0c]: https://github.com/lelandcrangel/offplumb/commit/ac95e0c
[cf4bc25]: https://github.com/lelandcrangel/offplumb/commit/cf4bc25
[abbafdf]: https://github.com/lelandcrangel/offplumb/commit/abbafdf
[eb8492d]: https://github.com/lelandcrangel/offplumb/commit/eb8492d
[30f25a6]: https://github.com/lelandcrangel/offplumb/commit/30f25a6
[a4d1f11]: https://github.com/lelandcrangel/offplumb/commit/a4d1f11
[19ef7cb]: https://github.com/lelandcrangel/offplumb/commit/19ef7cb
[88b3c3d]: https://github.com/lelandcrangel/offplumb/commit/88b3c3d
[44de272]: https://github.com/lelandcrangel/offplumb/commit/44de272
[c6b9b72]: https://github.com/lelandcrangel/offplumb/commit/c6b9b72
[141cdd2]: https://github.com/lelandcrangel/offplumb/commit/141cdd2
[97e9413]: https://github.com/lelandcrangel/offplumb/commit/97e9413
[a821323]: https://github.com/lelandcrangel/offplumb/commit/a821323
[f1b4515]: https://github.com/lelandcrangel/offplumb/commit/f1b4515
[0f8dff5]: https://github.com/lelandcrangel/offplumb/commit/0f8dff5
[596e3cb]: https://github.com/lelandcrangel/offplumb/commit/596e3cb
[74e64a0]: https://github.com/lelandcrangel/offplumb/commit/74e64a0
[c69dd59]: https://github.com/lelandcrangel/offplumb/commit/c69dd59
[7bae4da]: https://github.com/lelandcrangel/offplumb/commit/7bae4da
[b15df85]: https://github.com/lelandcrangel/offplumb/commit/b15df85
[b917cc9]: https://github.com/lelandcrangel/offplumb/commit/b917cc9
[b511113]: https://github.com/lelandcrangel/offplumb/commit/b511113
[8b36a63]: https://github.com/lelandcrangel/offplumb/commit/8b36a63
[4e14f61]: https://github.com/lelandcrangel/offplumb/commit/4e14f61
[85611dc]: https://github.com/lelandcrangel/offplumb/commit/85611dc
[8022c68]: https://github.com/lelandcrangel/offplumb/commit/8022c68
[13e62ec]: https://github.com/lelandcrangel/offplumb/commit/13e62ec
[4750b40]: https://github.com/lelandcrangel/offplumb/commit/4750b40
[e2eec5b]: https://github.com/lelandcrangel/offplumb/commit/e2eec5b
[cde51f0]: https://github.com/lelandcrangel/offplumb/commit/cde51f0
[34453f1]: https://github.com/lelandcrangel/offplumb/commit/34453f1
[18c4f61]: https://github.com/lelandcrangel/offplumb/commit/18c4f61
[040d20e]: https://github.com/lelandcrangel/offplumb/commit/040d20e
[95aaad8]: https://github.com/lelandcrangel/offplumb/commit/95aaad8
[6b2871e]: https://github.com/lelandcrangel/offplumb/commit/6b2871e
[6991d5b]: https://github.com/lelandcrangel/offplumb/commit/6991d5b
[eb0f22e]: https://github.com/lelandcrangel/offplumb/commit/eb0f22e
[b4c45e1]: https://github.com/lelandcrangel/offplumb/commit/b4c45e1
[2f465b3]: https://github.com/lelandcrangel/offplumb/commit/2f465b3
[4681f51]: https://github.com/lelandcrangel/offplumb/commit/4681f51
[5617191]: https://github.com/lelandcrangel/offplumb/commit/5617191
[f511e34]: https://github.com/lelandcrangel/offplumb/commit/f511e34
[5d8102d]: https://github.com/lelandcrangel/offplumb/commit/5d8102d
[dc29032]: https://github.com/lelandcrangel/offplumb/commit/dc29032
[5d4e6a7]: https://github.com/lelandcrangel/offplumb/commit/5d4e6a7
[d4ac2de]: https://github.com/lelandcrangel/offplumb/commit/d4ac2de
[9f9717a]: https://github.com/lelandcrangel/offplumb/commit/9f9717a
[a95fc89]: https://github.com/lelandcrangel/offplumb/commit/a95fc89
[c567dd4]: https://github.com/lelandcrangel/offplumb/commit/c567dd4
[e28c43c]: https://github.com/lelandcrangel/offplumb/commit/e28c43c
[65c3e00]: https://github.com/lelandcrangel/offplumb/commit/65c3e00
[61a162d]: https://github.com/lelandcrangel/offplumb/commit/61a162d
[3c9493d]: https://github.com/lelandcrangel/offplumb/commit/3c9493d
