# How often Offplumb is right

Two checks on twenty-five design systems that it wasn't written for. CI runs both.

```bash
npm run build
npm run accuracy:fetch     # about 700 MB, into a `systems` folder next to this repository
npm run accuracy:browser   # needs Chrome
npm run accuracy:score
```

`sources.json` has the exact version of everything, so the findings don't change unless the rules do. Nothing in the downloads is run.

## Are its facts right?

`check-browser.mjs` loads each system's own CSS in Chrome, turns each theme on as that system says to (`themes.json`), and compares what Chrome makes of it with everything Offplumb states as a fact: what a token comes to in each theme, which are the same in all of them, what a contrast is, which token has a literal's value, and that a missing token is missing. It also lists the colors Chrome sees that Offplumb never looks at.

`known-differences.json` has the ones found so far, each with its cause. A new one fails, and so does one that has been fixed and not taken out.

It can't say whether a finding matters. A color can be the same in every theme, as Offplumb says, because it's a logo.

## Is it worth saying?

`key/` has a label for each of 408 findings, drawn at random: up to five groups of errors and three of warnings for each rule in each system. Every label has its reason. A second reader labeled 80 of them without seeing these: the two agreed on whether a finding was right for 72 of the 78 both could judge, and on the exact label for 63 of 80. The second was easier on Offplumb, with 30% of errors right against 24%. Six labels were then changed on what it found. Most of the differences left are between `drift` and `taste`, or `taste` and `false`.

| Label | Means |
| --- | --- |
| `bug` | Wrong today: it does nothing, can't be read, or is plainly wrong in one theme |
| `drift` | Works today, but it's a hand-written copy of a token that exists for exactly this, or a token of the wrong kind with the same value |
| `taste` | True, and a matter of opinion |
| `false` | The code is right as it is, or what the finding says isn't so |
| `unclear` | Can't be told from here, as in CSS built from SCSS. Not counted |

`score.mjs` works out how much of what is reported is right (`bug` or `drift`) and compares it with `scores.json`. It fails if something right is no longer found, or if something that isn't is reported again, or as an error when it was a warning. After a change for the better, record it with `npm run accuracy:score -- --update`.

## After straying became the question

The labels were made when an error had to be something a person would see go wrong. Since then, a color or a size written by hand is an error because it's written by hand. White on a badge that is dark in both themes is `false` in the key and is reported now, on purpose. So the share that is right by these labels fell from 95% of 20 errors to 66% of 61, and is 18% of 17 for `raw-color`. Of the 78 known to be right, 72 are reported, where 68 were. The key hasn't been labeled again for the new question, and until it is, it says what a stray breaks and not whether it is one.

## What the numbers don't say

- These are the design systems' own components. People who use a design system have less reason to write a color by hand, so the rules about component styles are probably right more often in an app. That hasn't been measured.
- Findings are drawn evenly from the systems, so one with hundreds of the same counts the same as one with five.
- A label is a judgment, made by reading the source. None has been confirmed by the people who maintain it.
- The key is made of what is reported, so it can't say what is missed.
- A rule can be tuned until it fits the key. Before believing an improvement, try it on systems that aren't in it.

## On projects that aren't in the key

In December 2026 the rules were changed against the key, and then checked three times on projects they had never seen. Every run since, with its build and its data, is listed in [RUNS.md](RUNS.md). Each time they were left alone first, and a separate reader who didn't see what the rules thought judged the findings against the source.

| Projects | Findings judged | Errors that were right | Warnings that were right |
| --- | --- | --- | --- |
| gitea, linkding, miniflux, pdf.js, Firefox | 91 | 4 of 55 | 6 of 36 |
| Ten apps on Mantine, Shoelace, Web Awesome, Salt, Ionic, Pico, Tabler, Starlight and VitePress | 55 causes | 3 of 4 | 14 of 51 |
| Eight more on the same kinds of system | 52 causes | 6 of 15 | 11 of 37 |

The key said 74% before the first of these and 83% before the last, so it was far too kind. What came of them:

- The first was mostly files the configs had left out, and `@font-face`. Missing names now prove something only when they're close to one that's there, or have the system's own prefix.
- In the last, all five missing tokens were right and nine of ten sizes were not, so sizes aren't errors any more. Counting only what is an error now, those two sets of apps have 7 right of 8.
- Only about one in six raw and palette colors was a real problem, so a whole project's aren't reported without `--strict`.

### Since straying became the question

The rules for 0.8.0 were checked the same way on five projects they hadn't seen: tldraw, qBittorrent's web UI, Docmost (on Mantine), VueUse's docs (on VitePress) and Biome's site (on Starlight). Up to eight errors and three warnings were drawn for each rule in each, one for each cause and value, and a reader for each project judged them against the source, asking whether its maintainers would want it fixed. The readers didn't see which were errors.

| Labels | Errors | Warnings |
| --- | --- | --- |
| `bug` | 8 | 3 |
| `drift` | 19 | 3 |
| `taste` | 11 | 20 |
| `false` | 17 | 15 |
| Right | 27 of 55 | 6 of 41 |

Four of the false errors were the config's: tldraw's light theme is `.tl-theme__light` as well as `.tl-container`, and the config named only the second. Most of the taste is a color written by hand that no token has, which is an error on purpose. What came of the rest:

- A syntax highlighter's theme (`.token`, `.hljs`, `.shiki`, `[class*="language-"]`) is a palette of its own, like a chart's. On Biome's site it was 13 of 41 errors.
- Text on a surface that isn't like the page in any theme, such as white on a red pill, was told it can't follow the theme and pointed at the page's own token, which would turn dark in dark. Now it's pointed at a token that stays put, such as `--mantine-color-white`, and is a warning where there isn't one.
- In `padding: 6px 12px`, the 12px was an error for being `--mantine-spacing-sm` when the pair was tuned by hand. A size beside one no token has is a warning now. That was 54 of Docmost's 398 size errors.

Left alone: rules no one renders, a color under `opacity: 0`, a `noscript` file, colors on a video, and names that the system's own components set, which only the browser can tell. Whether the changes made the errors right more often needs projects the rules haven't seen again.

Then five more, with the rules left as they were after those changes: The Lounge, Ghost's Casper theme, Prettier's site (on Docusaurus), Radix's site (on Radix Themes) and Vite's docs (on VitePress), drawn and judged the same way with up to twelve errors for each rule. 7 of 46 errors were right. Two parts of that were the configs': Prettier's playground and Radix's Primitives demos are apps of their own that don't load the system, and 12 of the errors were there.

Put together with the round before, and leaving out what the configs got wrong, it comes down to one kind of finding:

| Errors in both rounds | Right |
| --- | --- |
| A size written in where a token has it (`off-scale`) | 17 of 19 |
| A name nothing declares (`unknown-token`) | 8 of 9 |
| A color written in that a token has (`raw-color`) | 3 of 8 |
| A color written in that no token has (`raw-color`) | 5 of 47 |

The readers called most of the last row taste: a one-off color nothing in the system is for. The rest were false: a palette that has to be what it is (the 99 colors IRC sends, a nick's color, the dots of a macOS window), text on a section that's dark in every theme with its background set on a parent, a theme of the project's own in a file of its own, and a vendored stylesheet. That a color written by hand is an error was a choice, made on 2026-12-01. These rounds say what it costs.

Fixed after it: `bold` is 700, so it matches a token of 700 instead of being called off the scale.

And the choice was changed on 2026-12-02: a color written by hand that no token has is a warning now. A copy of a token's color, and one that can't be read in some theme, are still errors. On the findings both rounds judged, leaving out what the configs got wrong, that takes the errors from 33 right of 84 to 28 of 36. Five right ones became warnings, among them a `black` and a `#4f4f4f` in qBittorrent. On the key, errors went from 66% right of 61 to 76% of 50. Both are the same findings judged again, not new projects.

#### 0.8.1 on five more

So 0.8.1 was tried on five projects it hadn't seen, with the rules left alone: Medplum's app and components (on Mantine), playwright.dev and Jest's site (on Docusaurus), Pinia's docs (on VitePress) and SST's docs (on Starlight). They were drawn and judged as before, with up to twelve errors for each rule. 17 of 35 errors were right, not the 28 of 36 the old findings had promised, and 8 of 33 warnings.

| Errors | Right |
| --- | --- |
| A name nothing declares (`unknown-token`) | 7 of 7 |
| A size written in where a token has it, other than a weight | 7 of 9 |
| A font weight where a token has it | 2 of 8 |
| White or black where a token has it | 0 of 7 |
| Another color where a token has it | 1 of 3 |

Missing names were all real: Pinia's docs use six that nothing declares, or that only the dark theme does, so the sponsors' background, a divider and the `kbd` style get nothing in light. Sizes held up. The two that didn't were a `z-index` matched to the modal's and a font size that Medplum's theme sets in JavaScript.

White and black didn't. Each matched a token that happens to be white or black, such as VitePress's search highlight text or Infima's `--ifm-color-emphasis-0`, on a banner or a button that's the same in every theme, where that token would turn dark. Over all three rounds, white or black that a token has was right 1 time in 17, other colors a token has 4 in 7, weights 7 in 16 and other sizes 19 in 23. Most wrong weights were in projects that write every weight by hand, or in CSS copied from elsewhere (a GitHub star button, a mock of a GitHub page).

It missed as errors: Jest's `--brand` and `--deepdark`, declared nowhere and used on the live announcement bar, are warnings because neither is close to a name that's there or has the system's prefix. Medplum's `gray-1` and `gray-3` borders, near white in the dark theme too, are warnings as palette colors.

So on 2026-12-03 white and black, and font weights, became warnings even where a token has them. On these five, that leaves 15 of 20 errors right, losing two weights Jest wrote by hand. On the key, errors went from 76% right of 50 to 90% of 40. Both are findings judged again, not new projects.

Then the miss in Medplum. Every pale gray border or outline that readers judged, in all three rounds, on a page with a dark theme, was a bug: it stays near white when the page turns dark, so it shows as a bright line. So on 2026-12-03 a gray border, outline or column rule paler than about 70% luminance, opaque, that a page with a light and a dark theme uses, is an error, whether it's written in or a palette token. White and black aren't, and neither is a gray on its own surface that stays put. On the key, it made one new error, a taste one (a spinner's gray ring in Mantine's editor), so errors went from 90% right of 40 to 88% of 41. Counted again with the rules as they are now, the three rounds of apps come to 41 errors right of 50, where they were 51 of 135 as judged. That's a re-count of findings that shaped the rules, not new projects. The fresh round below didn't bear it out.

The same reader then read 30 of the apps' style files for problems and found 12, none of which Offplumb had reported. Most are colors that only go wrong once their values are compared: a hover that turns pale in dark, a fallback in a `var()`, an `-rgb` twin that no longer matches. What it says is mostly right; what it doesn't say is a lot.

#### 0.8.2 and the pale-line rule on ten more

So the rules at that point, 0.8.2 and the pale-line error, were tried on ten projects they hadn't seen, left alone, with configs written by `offplumb init` and not by hand: React Native's site, Redux's site, Remotion's docs, Temporal's docs and Apify's docs (on Docusaurus), Hono's site and Vue Router's docs (on VitePress), Knip's docs and the OpenAI Agents SDK's docs (on Starlight), and Ryot (on Mantine). Five were added after the first five turned up only 8 errors between them: by default, most of what an untouched project has is now a warning. They were drawn and judged as before, with a reader for each project or pair.

| Errors | Right |
| --- | --- |
| A name nothing declares (`unknown-token`) | 8 of 8 |
| A size written in where a token has it | 4 of 9 |
| A color written in (`raw-color`) | 1 of 9 |
| All | 13 of 26 |

Warnings were right 10 times in 63. The re-count had promised 41 of 50; this is what 0.8.1 got on its own fresh round, 17 of 35. Tuning to findings already judged made each re-count better and left the share right on new code where it was, about half.

- Missing names held: 15 of 15 over the last two rounds. Old VitePress names that do nothing now, a typo of an Infima name, a step of Starlight's type scale that doesn't exist.
- The wrong sizes were all a match by value with a token for some other job: a `z-index` of 100 that is Infima's dropdown (twice, after a modal's last round), a code block's line height matched to body text, and Infima's `--ifm-leading-desktop`, which is a spacing multiplier and not a line height.
- The wrong colors were mostly the same: Tailwind's palette, written into demos, happens to be Infima's callout colors. One was a video frame drawn by Remotion, which has no theme. The pale-line rule was right once (a table border in Temporal) and wrong once (a border on a tooltip that is dark in both themes).
- The configs `init` wrote were right for nine of the ten. It left out React Native's own theme, which is SCSS, and Apify's theme, which a plugin in the repository loads; neither changed an error.

What it says about the method: a re-count of judged findings isn't evidence, however it's done. Only a fresh round is.

#### Value matches for the same job, on twenty more

So a match by value became an error only where the token is for the same job: a `z-index`, a scroll offset and a color that only a token for a thing of its own has (a callout's, the footer's, a button's) are warnings, and a number another token multiplies by a length, like Infima's `--ifm-leading-desktop`, isn't a line height. The key didn't move (88% of 41), nor did the kit (54 of 68).

Then the rules were left alone and tried on projects none of the rounds had seen, with configs from `offplumb init`: React Navigation, Lexical, Relay, Bluesky's docs, Kysely, Airbyte, Electron, Capacitor and Strapi (on Docusaurus), Rolldown, Slidev, UnoCSS, Vue I18n and Vite PWA (on VitePress), Style Dictionary, Luau, Vencord and AstroNvim (on Starlight), and TrguiNG and UEFI-Editor (on Mantine). Twenty projects had 37 errors between them; three had no findings at all. They were drawn and judged as before.

| Errors | Right |
| --- | --- |
| A name nothing declares (`unknown-token`) | 13 of 14, and 1 unclear |
| A size written in where a token has it | 6 of 7 |
| A color written in (`raw-color`) | 2 of 2 |
| Contrast in a theme (`theme-contrast`) | 0 of 2 |
| All | 21 of 25 |

Warnings were right 21 times in 90.

That is better than the two fresh rounds before, 13 of 26 and 17 of 35, but not all of it is the change. More of these errors were missing names, which have been right 28 times in 29 over the last three rounds. To see the change by itself, the rules from before it were run on the same projects. They had 5 more errors, which a reader then judged the same way: 1 right (a `z-index` of 100 on a dropdown menu, which is that token's job), 2 taste (line heights on a landing page that sets each one by hand) and 2 false (an overlay and a fixed nav at 100, neither a dropdown). On the same projects, that is 22 of 30 errors right before the change and 21 of 25 after it.

- The one wrong missing name was a Shoelace token in Style Dictionary's docs, which a script adopts at run time. The two wrong contrast errors were rules that a stronger selector replaces.
- Rolldown's `--vt-c-*` names are in a component copied from Vue's docs that seems never to be shown. The reader called them bugs, since they do nothing, and its theme package was checked: it doesn't declare them.
- A `z-index` that a token has is now right 1 time in 6, over the rounds.

#### Installed packages, on eighteen more

Then names a package sets stopped being reported (see the changelog), and the rules were tried on eighteen projects none of the rounds had seen, this time with everything they depend on installed, not only the system's package: DevLake, OpenRefine, Fiber, Ignite, JHipster, Geyser and Web3Auth (on Docusaurus), Endo, Swagger and ATLauncher (on Starlight), Altair, Pinia Colada, Gate and Terramate (on VitePress), and MakoTools, Qdrant and Prosperity (on Mantine). Gate has no system to read, and MakoTools is on Mantine 5, which keeps its theme in JavaScript. A nineteenth, Aptos, wouldn't install on the Node it was tried on. The configs came from `offplumb init`, and the sample was drawn and judged as before.

| Errors | Right |
| --- | --- |
| A size written in where a token has it | 11 of 12 |
| A name nothing declares (`unknown-token`) | 6 of 8 |
| A color written in (`raw-color`) | 4 of 13 |
| A color that stays the same in every theme (`theme-static-color`) | 0 of 2 |
| Two backgrounds that become one color in a theme (`theme-collapse`) | 0 of 1 |
| Contrast in a theme (`theme-contrast`) | 0 of 1 |
| All | 21 of 37 |

Warnings were right 6 times in 53. The rules from before the change had the same errors and 4 more, the same two names reported twice in Terramate, both set by VitePress's own components and both judged false.

That is the worst round since the first, and most of it was the configs, not the rules:

- Ignite turns Docusaurus's color switch off, so its site is only ever light. `init` gave it a dark theme anyway, and five colors were reported because the dark page lacked them. Readers called all five taste.
- Swagger's docs set their dark colors under `:root[data-theme=dark]`, which `init` didn't count as Starlight's dark theme, so two names set there were reported as declared nowhere.
- Altair's theme loads its stylesheets in an order `init` didn't follow, so its own brand color lost to the one it replaces. That made a contrast error, a static-color error and a white on the brand reported wrongly.
- The rest were a logo's fills in an inline SVG (2), rules nothing renders (2: a search box Docusaurus doesn't show and a leftover variable), a border that a dark rule replaces (1) and a line height on code that matches a token by chance (1).

The first three were fixed in `init`, and the base theme's own rules were made to stop leaking into the other themes, which the Swagger case also needed. A re-count of the same sample under the fixed build has 21 of 29 errors right, but a re-count isn't evidence; the next fresh round is. Still missed: logo art, dead rules, and a token Swagger sets only for dark and reads only inside dark rules, which is reported as set in one theme.

#### The configs fixed, on twenty-three more

Then the configs `init` got wrong were fixed (see the changelog), and the new build and the one before it were tried on twenty-three projects none of the rounds had seen, again with everything installed: Stencil, Socket.IO, Apache APISIX, MetaMask and WebdriverIO (on Docusaurus), Tauri, Expressive Code, Hey API and Starlight Blog (on Starlight), Vitest, mise, Rollup, Elysia, Faker, ESLint Stylistic, Oxc and Vue Test Utils (on VitePress), and Homarr, Remnawave, Mantine DataTable and Mantine React Table (on Mantine). Two had nothing to check. Starlight's own repository builds its stylesheet from source, so a clone has none. Effect's site has moved off Starlight, and `init` took an alias to its own stand-in for Starlight's components as Starlight and said it wasn't installed. Rollup, Starlight Blog and Vue Test Utils had no findings. Each build wrote its own config with `init`, and the sample was drawn and judged as before.

The fixes hardly came up. Three Docusaurus sites set `disableSwitch`, all to `false`. Tauri writes its dark rules in SCSS, which isn't read for tokens. Only Elysia's config changed: its theme imports `tailwind.css` from outside `.vitepress`, which the build before missed. That added three errors, one easing curve written by hand in three places where the project has a token for it, judged drift. It also added warnings, two of which readers called bugs: an easing name declared nowhere, and inline code left on a pale chip in dark tips. Everywhere else the two builds reported the same findings.

| Errors | Right |
| --- | --- |
| A name nothing declares (`unknown-token`) | 20 of 20 |
| A size written in where a token has it | 12 of 37 |
| A color written in (`raw-color`) | 3 of 15 |
| A color that stays the same in every theme (`theme-static-color`) | 0 of 1 |
| All | 35 of 73 |

Warnings were right 18 times in 107.

Missing names have now been right 47 times in 50 over the last four fresh rounds, and the two wrong in the round before were the Swagger config, since fixed. Sizes were the opposite of the round before (11 of 12 then):

- 36 of the 37 were on Mantine, and 11 were right. Most of the rest are in two apps that keep pixel scales of their own: Homarr's control-center widget and Remnawave's recap page, where 4px, 10px, 12px or a line height of 1.4 equals a Mantine token only by chance. Readers called them taste. Over the three rounds before, Mantine sizes were right 17 times in 20, so it's these apps rather than Mantine.
- Three were in Homarr's docs app. It depends on `@mantine/core`, so `init` checks it, but its pages are on another system and never load Mantine's CSS. Five of the wrong colors and the one static-color error were there too, most of them in a mock of a Homarr screen colored with Mantine's palette.
- The other wrong colors were examples showing a reader how to pass a style (2), a stylesheet nothing imports (1), the inside of a mock browser and phone that are light in both themes (2), a color passed to a third-party widget (1) and white text in an app that is only dark (1).

What it says: a size equal to a token is drift only where the project uses that scale. An app that writes most of its sizes by hand isn't straying when one of them lands on a token. And a package's dependencies don't say which stylesheets its pages load.

So a size in a file that keeps a scale of its own became a warning: where at least twice as many of the file's sizes are ones no token has as are on the scale. On this round, that makes 10 of the wrong size errors warnings, and none of the right ones. Over every round judged so far, it makes 12 of 78 size errors warnings, 2 of them right (a `padding: 10px` in Medplum's chat and in Qdrant's file tree, both files that mostly write sizes of their own), so size errors go from 50 of 78 right to 48 of 66. That is a re-count; the next fresh round is what counts. The docs app was left alone: it does load Mantine's stylesheet, for one widget's preview, so what system a page is on can't be told from what the app imports.

#### Sizes on a scale of their own, on twenty-one more

Then a size in a file that keeps a scale of its own became a warning (see the changelog), and the new build and the one before it were tried on twenty-one projects none of the rounds had seen, with everything installed. The round leans on Mantine, where nearly every size error has come from: Mantine ContextMenu, Holoplay, Satisfactory Logistics, Ruffle's site, COH3 Stats, Trophy Hunt, Chicory's data site, Eagle WebUI, Kopia's UI and VisaWhen (on Mantine), Ionic's docs, Home Assistant's Companion docs, Yazi's site and Excalidraw's developer docs (on Docusaurus), Reka UI, WXT, Task and Nolebase (on VitePress), and Astro's docs, TypeSpec and Starlight Links Validator (on Starlight). COH3 Stats and Starlight Links Validator had no findings. The sample was drawn and judged as before.

| Errors | Right |
| --- | --- |
| A size written in where a token has it | 9 of 26 |
| A name nothing declares (`unknown-token`) | 6 of 26 |
| A color written in (`raw-color`) | 0 of 6 |
| A palette color where the theme has a token for the job (`primitive-color`) | 0 of 3 |
| Contrast in a theme (`theme-contrast`) | 1 of 1 |
| All | 16 of 62 |

Warnings were right 14 times in 113.

The change did what it was for. The build before it had the same findings and 17 more errors, in Satisfactory Logistics and Chicory, which a reader judged separately: 13 taste (map popups and filter chips sized by hand in pixels, and a 4, 8 and 16 pixel grid of the project's own) and 4 drift (two map panels padded `10px 12px` where the project writes that pair as Mantine's tokens elsewhere). On the same projects, that is 20 of 79 errors right before the change and 16 of 62 after it.

But the round was the worst yet, and most of it was one thing the rules don't know: a Mantine theme written in JavaScript. `init` already says when an app passes Mantine a theme, but the check doesn't act on it, and 27 of the 46 wrong errors came from it:

- **Colors and steps a theme adds.** Trophy Hunt adds palettes called `primary-dark`, `accented` and others, VisaWhen adds `ink` and `stamp`, and Eagle adds spacing steps `xxs` and `xxxs`. Mantine writes each as a custom property when the page runs, `--mantine-color-ink-2` and the like, so the 14 names reported as declared nowhere were all there. Before this round, names nothing declares had been right 47 times in 50.
- **Sizes a theme changes.** VisaWhen's theme sets its own font sizes and line heights, so its 12px and 1.45 match only Mantine's defaults, not what the page uses (6 errors). Ruffle's theme writes `--ruffle-blue-*` the same way (warnings only).

Leaving those out, errors were 16 of 35. The rest: sizes in files that keep a pixel rhythm without crossing the two-to-one line (Chicory, 4; Satisfactory Logistics, 4), palette grays in apps that are only ever light (Eagle, 2), and colors in Astro's docs that are the values of tokens the config doesn't read (3).

So the check now reads a Mantine theme written in JavaScript (see the changelog). Run again on the ten Mantine apps, with configs from the new `init`, the sample's errors went from 11 right of 54 to 11 of 31: the 12 Trophy Hunt names, Eagle's 2 steps and VisaWhen's 6 names are no longer errors, and three of VisaWhen's sizes are warnings that name the theme's value as the nearest. Two of its line heights are still errors, now naming the theme's own `lg` and `xs`, which are what 1.4 and 1.45 are. That is a re-count on projects the change was made for, not evidence; the next fresh round is.

#### Mantine themes read, on sixteen more

Then the check learned to read a Mantine theme written in JavaScript (see the changelog), and the new build and the one before it were tried on sixteen Mantine apps none of the rounds had seen, each with a theme of its own and everything installed: Feishin, Chatbox, DevTools-X, Pipedash, MediKeep, Mantine Analytics Dashboard, PKVault, MatrixHub, Markup, PondPilot, Pawn Appetit, Deadair, Larafeed, Semble, VUI and Pointauc. They were found by searching GitHub for `createTheme` beside custom colors, spacing or a CSS variables resolver, and kept if they were active, had stylesheets of their own and a lockfile. Pointauc also has VitePress docs, which `init` wrote a config for first; its Mantine app was checked instead, since that is what the round is for. The sample was drawn and judged as before.

| Errors | Right |
| --- | --- |
| A size written in where a token has it | 79 of 135 |
| A name nothing declares (`unknown-token`) | 10 of 13 |
| A palette color where the theme has a token for the job (`primitive-color`) | 6 of 9 |
| A color written in (`raw-color`) | 6 of 32 |
| Contrast in a theme (`theme-contrast`) | 0 of 2 |
| An invalid color | 1 of 1 |
| All | 102 of 192 |

Warnings were right 20 times in 134.

It is the best round on Mantine so far, and the change is most of why. On the same projects the build before had errors right 81 times in 203: the errors both builds have, plus 43 drawn from those only the old one had, which a reader judged separately. Of those 43, 38 were false, nearly all a name the theme adds (PondPilot's virtual colors alone gave the old build 133 errors) or a size compared with Mantine's default where the theme sets its own. Reading the theme also made errors the old build didn't have, mostly sizes that now match a step the theme sets, like Feishin's 8px `sm` and Chatbox's 4px `xxs`: 24 of the 32 drawn were right.

Three of the 43 were right, and two of those were bugs the new build no longer reports. Both are the theme's real value meeting a rule's limits, not a misreading. PKVault's theme makes `gray-3` a warm beige, #cfc4b8, which still glares as a divider on the dark page but is too warm and too dark for the pale-line rule. Semble's theme makes `blue-8` #0088be, so a hovered link is 2.8:1 on the dark background, but it's only 3.7:1 on the light one, and the contrast rule only reports a pair that reads well in one theme. Neither limit was changed for this round; they're for the next one to test.

What was wrong:

- **Styles that never reach a themed page** (about a third). MediKeep has stylesheets nothing imports and classes no component uses (15 judged dead). Semble draws its share images with Satori, from `next/og`, which can't read CSS variables at all (11). Pawn Appetit's and Chatbox's startup-error screens render before the theme does.
- **A theme of the app's own beside Mantine's.** MediKeep sets its dark colors under `[data-theme='dark']`, which `init` didn't take for a theme.
- **A theme built with code.** Pipedash makes its spacing with `Object.fromEntries` over a table, which isn't read, so three of its steps were reported as declared nowhere.
- **The usual taste:** values that only share a token's number, and pixel grids of a project's own.

#### Rules that never apply, a re-count of the same sixteen

Then the check learned to tell a rule that can never apply: one whose class nothing in the project's code names, or a stylesheet nothing imports or links. Findings in one are set aside, as with other findings that are more often meant than not, and say the rule looks left over. A class counts as named when the markup or code has it as a word (a CSS module's by the key it's read with), when the code puts class names together from its start (`badge-${tone}`), when a package the project depends on has it (a router's current-link class), when it's a library's own (`mantine-Spotlight-actionsGroup`), or when a build names modules' classes that way (`generateScopedName`). A test or a README's example doesn't count. A published package, a stylesheet none of whose classes turn up, and a checkout too partial to tell are left alone.

This is a re-count, not a fresh round: the sixteen projects above, cloned again at the same commits, with the same configs and the readers' labels. It set aside 24 of the judged findings. Readers had called 17 of those false, and none a bug. The other seven they judged worth fixing (four errors and three warnings) are each in a class or file that nothing in the project uses, checked by hand. Errors in the sample went from 102 right of 192 to 98 of 173, so the four lost are the four dead ones. Across the sixteen, errors went from 1,879 to 1,380, nearly all of the drop in MediKeep's old page stylesheets, where 18 classes drawn at random were each named nowhere but their stylesheet. Four of the findings readers had called dead are kept: a class name the code could put together (`loading-${size}` makes `.loading-container` possible), and a rule another overrides, which this doesn't look for.

The rule was changed four times on what this re-count showed, so it needs a fresh round before its numbers mean much.

#### The fresh round for it: unseen10

Twenty-four projects nobody had checked yet, with the configs `offplumb init` wrote: eight Docusaurus sites, two VitePress, two Starlight and twelve Mantine apps, the last eight picked because hand-written CSS modules are where the re-count found dead rules. Eighteen had findings. Seven readers judged 204 drawn as before (up to 12 errors and 3 warnings per rule in each project), from the source alone.

| | Right |
| --- | --- |
| Errors | 52 of 92 |
| Unknown tokens | 14 of 15 |
| Colors | 6 of 10 |
| Sizes | 32 of 67 |
| Warnings | 20 of 116 |

The rules for rules that never apply changed none of those errors. Across all twenty-four projects they set aside four findings, all warnings. Readers called two false, one taste, and one drift. That one was a Docusaurus sidebar class, `theme-doc-sidebar-item-category-level-1`, which Docusaurus builds at run time as `` `theme-doc-sidebar-item-category-level-${level}` ``. The check looked for a package's classes only as whole words, so it called the class unused. Now a package counts too when it puts a class together from the class's start, as the project's own code already did. That keeps the three others set aside, and on the sixteen of the re-count it changes none of the judged findings. It also keeps 36 more of MediKeep's, where a short start such as `no-` or `edit-` turns up in some package, which errs toward showing a finding.

So on new projects dead rules are rare where findings are. Most unused classes here hold nothing the rules look at. Readers called two GZCTF findings false because their CSS-module classes are unused, `.tooltip` (an error) and `.description` (a warning), and both were kept, because a module's classes were looked for in the whole project, not only in the files that import it. The next section changes that.

The other wrong errors are sizes readers called outside the system (a landing page's or an illustration's own geometry: Daily Place 0 of 12, Bondery 1 of 13) and Surrealist's theme, which comes from a package of its own (`@surrealdb/ui`) that init doesn't read, so its 8px radius and 13px small text were taken for Mantine's defaults. Data in `offplumb-rounds/unseen10`.

#### A CSS module's classes, looked for where it's imported

A CSS module's classes were counted as used when any file in the project read the name off any object. Generic names like `.title`, `.link`, `.item` and `.icon` are read somewhere in nearly every app, so a module could keep a class none of its own importers use. Now each module's classes are looked for in the files that import it, found by relative path or by the path after an alias (`@Styles/Banner.module.css`). The module counts as used whole only where one of those files hands it on whole (`classNames={classes}`, a re-export). A module nothing can be traced to is still judged on the whole project, as before.

This is a re-count on the same two sets, not a round. On unseen10 it set aside seven more findings, ten in all. Two were in the judged sample: GZCTF's `.description`, which the reader had called false, and a Mantine UI line height the reader called taste, in a FAQ block whose `.control` and `.content` are never passed to its Accordion. GZCTF's `.tooltip` is still kept, and rightly: AppNavbar.tsx hands the module to Mantine's `<Tooltip classNames={classes}>`, which puts `classes.tooltip` on the tooltip, so the reader was wrong that nothing uses it. Errors judged right went from 52 of 92 to 52 of 91.

On the sixteen of the re-count it set aside 27 more findings in seven apps, and every one is in a class none of its module's importers read, checked by hand. Most are a class copied to a new module and left behind in the old one. DevTools' navbar styles are in `styles.module.css`, read by `Navbar/index.tsx`, and in `ungrouped.module.css`, whose two importers read none of them. PointAuc's `.wheelWinner` is in `WinnerBackdrop.module.css` and in `BaseWheel.module.css`, which nothing reads it from. Two of the 27 were judged: a hand-written 18px (drift) and a font family set from a variable declared nowhere (a bug), both in DevTools' leftover copies. Those are real slips in rules that don't apply, so set aside is right, but it does take a drift error out of the count: 97 right of 172, from 98 of 173. Across the sixteen, errors went from 1,380 to 1,375.

One slip was caught while counting. A file that imported two modules and handed one on whole made both count as whole, which kept GZCTF's unused `.fw700`. Whether a module is handed on whole is now decided for each import.

#### A scale the project never uses

In unseen10, 35 of the 40 errors readers judged wrong were sizes. The largest group was Daily Place, which writes every spacing, font size and radius by the pixel in its CSS modules and never once uses one of Mantine's tokens for them. Its 16px gap matches `--mantine-spacing-md`, and readers called each such match the project's own convention, not drift.

The judged sample of every round so far keeps each finding's message, and a size error's message already says how many of the scale's values in the project are written in. So whether the project uses a scale's tokens at all can be read off all 332 judged size errors, without running anything again:

| In the whole project, for that scale | Size errors right |
| --- | --- |
| Mostly tokens | 47 of 81 |
| Some tokens | 109 of 189 |
| No tokens at all | 23 of 62 |

Where there are no tokens, how many values are written in decides it. With fewer than ten, errors were right 14 times in 30, among them Pawn's six font sizes and HyperDX's three, small sets where a hand-written size is often real drift. With ten or more, they were right 6 times in 24: Daily Place's 69 spacings and 29 font sizes, PondPilot's 36 spacings and 17 radii. (Font weights are left out of both: they're warnings already.)

So now, where a project writes ten or more of a scale's values and none of its tokens, a value that matches one is a warning, and says the project may not use the scale. One token anywhere is enough to keep them errors.

This is a re-count, not a round. Rerun on the two rounds whose projects are still on disk, 22 judged errors became warnings, and 18 of them were judged wrong. In unseen10 all 8 were Daily Place's, judged taste, so errors right went from 52 of 91 to 52 of 83. In unseen9 it took 14, four of them right: three of Pawn's spacings and one of PondPilot's font sizes, so errors right went from 97 of 172 to 93 of 158. From the messages, the rounds before would lose one more, a Qdrant radius. The answer key and the kit are unchanged. Data in `offplumb-rounds/scales`, and the fresh round is next.

#### The fresh round for it: unseen11

Twenty-four projects nobody had checked, with the configs `offplumb init` wrote: fourteen Mantine apps, four Docusaurus sites, three VitePress and three Starlight. Sixteen had findings. Menufic is on Mantine 5, which keeps its theme in JavaScript only; hlink is on VitePress 0.22, which has no dark theme; OpenList's docs aren't laid out as a VitePress site; and eBoto uses none of the four. Seven readers judged 173 drawn as before, from the source alone.

| | Right |
| --- | --- |
| Errors | 45 of 73 |
| Sizes | 31 of 53 |
| Colors | 11 of 15 |
| Unknown tokens | 3 of 5 |
| Warnings | 14 of 100 |

It is the best round yet: errors were right 62% of the time, against 57% in unseen10 and 53% in unseen9.

The rule for a scale the project never uses came up once. Polimoney's 22 spacings are all in meeting-notes pages under `docs/`, which don't load Mantine at all, and its four errors there became warnings. A reader judged the two drawn false, and nothing judged right was lost: 0.8.4 had 45 right of 75. The other apps that write many sizes by hand use some of the scale's tokens too (LanGuard 10 of 84 spacings, NarraFork 59 of 163), so their errors stand, and LanGuard's were right 17 times in 24. So the rule is narrow, as meant, and where it came up it was right.

What was wrong:

- **Sizes that are a component's own geometry** (12): a skeleton row's padding, a 2px corner on a 10px swatch, padding paired with a negative margin. Most were taste.
- **A theme from a package of the project's own** (3). Pitot's Mantine theme comes from `@labstack/ui`, which `init` doesn't read, so `--mantine-color-accent-light` was called declared nowhere and its 1.5 line heights were taken for Mantine's. It's the second round running, after Surrealist's `@surrealdb/ui`.
- **Pages outside the app** (5): NarraFork's browser test fixtures (`*.browser-fixture.tsx`), and Polimoney's meeting pages, two of whose errors the rule above didn't reach.
- **The usual few colors** (4), each meant: a QR code's box kept white in both themes, a badge's dark text on a fixed yellow.

Data in `offplumb-rounds/unseen11`.

#### A theme from a package of the project's own

Surrealist and Pitot each keep their look in a package of the company's own, and the last two rounds both judged findings wrong because of it. Surrealist imports `MANTINE_THEME` from `@surrealdb/ui`, whose theme makes `--mantine-radius-sm` 8px and `--mantine-spacing-lg` 16px; reading Mantine's defaults, the check told it to use radius-sm for 4px and spacing-lg for 20px. Pitot's `@labstack/ui` sets `--labstack-focus`, `--labstack-raised` and `--labstack-control-border` as the page runs, and the check called them declared nowhere.

Now a theme imported from a package is followed into the package: to the file its `package.json` exports, through a bundle's short names for Mantine's functions (`cd` for `createTheme`, `tO` for `rem`), names declared together in one list, and the list of exports at its end. And the names packages set are looked for from each app's own `package.json`, where before only the one at the top of the project counted, and Pitot has none there. A name a package puts together from a start and a key of its own, like `` `--labstack-${key}` `` over `{ "control-border": … }`, counts as set.

Rerun on the forty projects of the two rounds before (unseen10 and unseen11) that had a config, it changed findings in five, and none that readers had judged right:

- **Surrealist:** the sizes now name the theme's tokens: 4px is radius-xs and 0.875rem font-size-md, as the readers said, and 12px is spacing-md. The 20px margin is a warning, on no step. Four of these had been judged false.
- **Surreal's docs**, on the same theme: two 20px paddings became warnings. The one drawn was judged taste.
- **Pitot:** seven unknown-token warnings, on three names, are gone. The three drawn had been judged false.
- **GZCTF and MusicCaster**, whose apps sit in a folder below the top: six names that Mantine's own components set as they run, like `--input-height` and `--app-shell-footer-height`, are no longer called unknown. The two drawn had been judged false.

Pitot's own theme is still unread. `buildTheme()` is a function that checks its inputs and works its colors out, which can't be followed without running it, so its `accent` colors and 1.5 line heights still go unseen: three of its findings stay wrong.

Data in `offplumb-rounds/pkgtheme`.

#### The fresh round for it: unseen12

Twenty-four projects nobody had checked, with the configs `offplumb init` wrote. Sixteen are Mantine apps, most in a monorepo with the app or its theme in a package of its own: LikeC4, POML, Kurrier, TapCanvas, Pikku, BillManager, Visual Dynamics, Syngrisi, Sunodo, GH Skyline, HydroNext, Gongyu, the GDC data portal, Coveo's Plasma, ParaSpell's XCM tools and Sola MPD. Three are Docusaurus sites (OpenAPI Stack, HHVM's docs, UTCP's specification), three VitePress (Fate, Travellings, MAVLink's guide) and two Starlight (Web Monetization, RoboStack). Twenty-two had findings: `init` found none of the four systems in Pikku, and Kurrier had nothing to report. LikeC4 and Sunodo were checked on their docs sites, the first config `init` wrote, not on their Mantine apps. Seven readers judged 229 drawn as before, from the source alone.

| | Right |
| --- | --- |
| Errors | 57 of 101 |
| Sizes | 38 of 71 |
| Unknown tokens | 10 of 12 |
| Colors | 9 of 18 |
| Warnings | 19 of 128 |

Errors were right 56% of the time, against 62% in unseen11, 57% in unseen10 and 53% in unseen9.

Half the change came up. Every app's theme was in its own source, where `init` already found it, and none came from an installed package's bundle, so following a theme into a package had nothing to do. Looking for the names packages set from each app's own `package.json` did: 50 unknown-token warnings went away in eight apps. All were names Mantine's components set as they run (`--loader-size`, `--app-shell-navbar-width`, `--step-color`), but one that Expressive Code sets. A separate reader judged 15 of them, one for each name in each app, and called all 15 false. The errors were the same under both builds.

What was wrong:

- **Pages the system never reaches** (13). HydroNext's email templates and a stand-alone error page, which no stylesheet reaches. Web Monetization's docs components, which load Starlight and a design system of the project's own (`@interledger/docs-design-system`), but not the `webm.css` whose spacing tokens they were told to use. GDC's chart labels, in the units of an SVG that scales.
- **A system of the project's own beside Mantine's** (11 of TapCanvas's 20). TapCanvas keeps a `--tc-*` scale that its design doc says to use first. And it hands its Mantine theme only to `MantineThemeProvider`, which doesn't write CSS variables, so Mantine's tokens on the page are the defaults, and a size that matches one does so by chance.
- **A theme built with code** (2). GDC adds its palettes with `Object.fromEntries` over a table, so `--mantine-color-base-1` and `base-8` were called declared nowhere. Pipedash did the same in unseen9.
- **The usual:** a component's own geometry (a close button's glyph, a spinner's gap, a 2px corner on an icon), sizes that match a token by chance in files that write their own, and pale borders in apps with no dark theme.

Data in `offplumb-rounds/unseen12`.

#### What unseen12 found, fixed

Three of those causes were the check's, and are fixed:

- **A table marked `as const` with nothing after it.** TapCanvas's theme takes its steps from a table of the project's own tokens, written `{ … } as const` with no semicolon, and the next line starts a new statement. The reader took the next statement for part of the type and lost the table, so every step was known by name and none by value, and sizes were compared with Mantine's defaults. Now it's read, and so is a font list put together with `.join(', ')`.
- **A palette made from a table.** GDC writes its palettes as `Object.fromEntries(Object.entries(table).map(([key, values]) => [key, Object.values(values)]))`, and Pipedash its spacing the same way (unseen9). Those calls are read now, with `Array(10).fill(…)`, and a function's parameters can take a value apart (`[key, values]`, `{ name }`).
- **Pages the system can't reach.** An email template, by its name or its folder's (`mail.html`, `emails/`), and an HTML page that loads no stylesheet and uses no custom property, are out of the system's reach: mail clients don't read custom properties, and a page of its own doesn't load the tokens. Their findings are set aside like rules that never apply, kept for `--strict` and saying why.

This is a re-count on the four rounds still on disk, 81 projects, with the build before the change and after it, counting the judged errors each still reports:

| Round | Errors right before | After |
| --- | --- | --- |
| unseen9 | 85 of 142 | 85 of 137 |
| unseen10 | 52 of 81 | 52 of 81 |
| unseen11 | 45 of 73 | 45 of 73 |
| unseen12 | 57 of 101 | 56 of 89 |

Every judged error that went was judged wrong but one. In unseen9, Pipedash's three spacing steps are no longer called declared nowhere, and two of Chatbox's colors on a start-up error page are set aside. In unseen12, GDC's two palette names are known, HydroNext's mail layout and error page are set aside, and seven of TapCanvas's size errors are warnings now that its own steps are known, six judged wrong and one drift (a pair of paddings tuned together). One TapCanvas warning became an error, a 14px radius that is now the theme's `xl`, which the reader had judged false.

With its theme read, TapCanvas has 2,120 errors where it had 992: hand-written sizes equal to a step its theme sets from its own table. A separate reader judged 18 drawn from those only the new build has, and called 15 drift and 3 taste. GDC gained two color errors now that its palette is known; the one drawn was drift. The answer key (88% of 41) and the kit (54 of 68) are unchanged.

Still not handled: TapCanvas gives its theme only to `MantineThemeProvider`, which writes no CSS variables, so on the page Mantine's tokens keep their defaults; the check reads the theme as what the project means. And Web Monetization's docs components load a different system from the one its config reads. A fresh round is next. Data in `offplumb-rounds/fixes13`.

#### The fresh round for it: unseen13

Twenty-four projects nobody had checked, with the configs `offplumb init` wrote. Nineteen are Mantine apps: StoryGen Atelier, Veritas Kanban, Calagopus, Meilisearch UI, PostyBirb, Surmai, OMSHub, Werkyn, Info Pride, FitGirl Repacks Manager, Progeny, Broken Link Website, Excalimate, Planit, Ottabase, IceSlab, Google's Stax, Cyrene Agent and Noise Canvas. Six of them send mail. Two are Docusaurus sites (PlayCanvas's developer site, NeXT's docs), two Starlight (GPT Wordbook, Catppuccin's theme) and one VitePress (Lumen). Nineteen had findings: four had none, and Excalimate stopped the check (below). Seven readers judged 227 drawn as before, from the source alone.

| | Right |
| --- | --- |
| Errors | 71 of 107 |
| Sizes | 47 of 78 |
| Unknown tokens | 10 of 11 |
| Colors | 14 of 18 |
| Warnings | 14 of 120 |

Errors were right 66% of the time, against 56% in unseen12, 62% in unseen11 and 57% in unseen10.

None of the change came up. The two builds reported the same findings in every project. Four themes have a table marked `as const`, but each ends in a semicolon, which was already read. No theme builds a palette with `Object.fromEntries`. Every app that sends mail builds it in its backend (Rust, Go, TypeScript) or in scaffolding scripts, outside the folders checked. So the round says how the rules do on code they hadn't seen, and nothing about the fixes, which still need a round where they come up.

Ten of the right errors were bugs, all tokens that don't exist, so the line does nothing. Cyrene writes `--rb-text` and `--rb-border` where its tokens are `--rb-text-body` and `--rb-border-default`, which leaves a modal's `font` shorthand invalid. OMSHub writes `navyBlue` where its theme registers `navy`. PlayCanvas's tables use four Infima names that Infima doesn't have, so their borders and zebra stripes never show.

What was wrong:

- **Values that match a token by chance** (15): 2px corners on swatches, highlights and bars equal to `radius-xs`, line heights of 1.25, 1.5 and 1.6 equal to a step meant for another text size, and paddings inside parts built to fixed sizes.
- **Files where Mantine isn't the system** (12): Ottabase's pages are styled with its own brand engine on shadcn and mount Mantine on one demo route. Werkyn is a Tailwind app that has Mantine only through its BlockNote editor. StoryGen's hand-written glass skin and Stax's modals write pixels throughout. Progeny keeps a 4px grid of its own beside Mantine's.
- **A color in the theme's own definitions** (4): Cyrene's and IceSlab's palettes written as hex where they're defined, and a paint-chip frame in Info Pride.
- **A stand-alone page with variables of its own** (2): FitGirl's Electron splash, `public/loading.html`, loads no stylesheet but declares and uses its own `--bg` and `--primary`. The reach check takes any `var(--` as the system reaching the page, so it wasn't set aside.
- **Icon glyphs sized as text** (2), and a misspelled token in a line nothing reads (1).

**A crash.** Excalimate stopped the check under both builds with "Maximum call stack size exceeded". In the contrast rule, a component's own custom properties that refer to each other in a loop are followed without end: the depth limit marks the value unknown but doesn't stop the recursion. Its findings aren't in the round.

One reader labeled four of IceSlab's colors drift where the hex is a color of the project's own palette but the suggested Mantine variable has a different job. They count as right here, as the code does stray, but the suggestion was wrong.

Data in `offplumb-rounds/unseen13`.

#### What unseen13 found, fixed

Two of those were the check's, and are fixed:

- **A custom property set to itself.** Tailwind 4 names a color for its utilities with `@theme { --color-surface: var(--color-surface) }` and takes the value from elsewhere. The contrast rule followed the property into itself until the stack ran out, so the whole check failed. Past six levels a value is now one it can't tell.
- **A page with variables of its own.** A page that loads no stylesheet and declares every custom property it reads, like FitGirl's splash with its own `:root`, is out of the system's reach as much as one with no custom property at all. It isn't if it reads one it doesn't declare, or a script on it sets one.

This is a re-count on the three rounds still installed, 59 projects, with the build before the change and after it. unseen10 and unseen11 couldn't be rerun: their packages were removed for space, and `init` reads them.

| Round | Errors right before | After |
| --- | --- | --- |
| unseen9 | 85 of 137 | 85 of 137 |
| unseen12 | 56 of 89 | 56 of 89 |
| unseen13 | 71 of 107 | 71 of 105 |

Two pages changed. FitGirl's splash lost 2 errors and 16 warnings, and Cyrene's splash 6 warnings. Both errors had been judged false. Excalimate is checked now: 1 error and 1,449 warnings, nearly all sizes on its Astro landing page, where the project never uses the scale. A separate reader judged the nine drawn, and called five taste and four false. The error is a color said not to follow the dark theme on that landing page, which has no dark theme: `init` put the landing page in with the Mantine app, whose themes it doesn't have. That's still open. The answer key (88% of 41) and the kit (54 of 68) are unchanged.

Data in `offplumb-rounds/fixes14`.

#### A fresh round for the unreleased fixes: unseen14

Twenty-four projects nobody had checked, with the configs `offplumb init` wrote, under the current build and the one from before the changes unseen12 led to, so that the fixes from both of the last two write-ups could come up. Twenty were picked as Mantine apps: OpenTAKServer UI, CrowdUp, Deakin Detonator Toolkit, cccbib, Essencium, DeadHash, Free Planning Poker, Another S3 Manager, Next Growers, TrueVote, DartsMate, UP-admin, League Manager UI, MedBrains, Ledger, BC Gov's Platform Services Registry, Funding the Commons' Impactful Events, Noeko, itskai.me and Konkrad's CMS. Two are Docusaurus sites (Keploy's docs, OpenTofu's site), one VitePress (Chromatone) and one Starlight (Athena OS's docs). For MedBrains, the round checked its Docusaurus docs (below). Seventeen had findings. CrowdUp, cccbib and Free Planning Poker no longer use Mantine, so `init` found no system. Detonator is on Mantine 5 and Next Growers on 6, which have no CSS tokens. DeadHash and UP-admin had none. UP-admin's frontend installed only after a private icon package was taken out of its `package.json`. Seven readers judged 181 drawn as before, from the source alone.

| | Right |
| --- | --- |
| Errors | 46 of 88 |
| Sizes | 20 of 45 |
| Unknown tokens | 15 of 19 |
| Colors | 11 of 24 |
| Warnings | 7 of 93 |

Errors were right 52% of the time, against 66% in unseen13, 56% in unseen12 and 62% in unseen11. One project carries most of the drop: Impactful Events had 163 errors, and 13 of its 19 drawn were wrong.

None of the fixes came up again. The two builds reported the same findings in every project.

Seventeen of the right errors were bugs, nearly all tokens that don't exist. TrueVote writes `--mantine-color-primary-7` with no `primary` color, `--mantine-h7-font-size`, `--mantine-white`, and `-rgb` channels Mantine 8 doesn't have. Impactful Events uses a `purple` palette that neither Mantine nor its theme has. Essencium maps Tailwind names onto two Mantine variables that don't exist. Keploy's hero rule wipes out Infima's background with a token declared nowhere. Two of Impactful's were fixed light boxes whose text follows the theme, unreadable in dark.

What was wrong:

- **Values that match a token by chance** (21): Impactful's schedule, docs, community and print stylesheets write their own pixels and rems throughout, and League Manager's components write theirs inside, with Mantine's spacing only at page level. Corners of 2px and 4px on swatches and scrollbar thumbs, and a tiptap stylesheet the Registry styles with Tailwind.
- **Email templates written in React** (6): itskai.me's and the Registry's emails are `.tsx` files built from `@react-email/components`. The reach check only knows emails written as HTML, `.mjml` or a template language, so these weren't set aside. Over the whole round, 16 errors and 24 warnings sit in such files.
- **Other colors outside the system** (7): a print stylesheet with its own greys, a report page that styles injected HTML, a block title nothing shows, a fixed amber scrollbar, and Keploy's enterprise purple, written by hand with a dark override of its own but no token.
- **A palette step written as hex** (4): League Manager writes steps of its dark palette where no named token has that job.
- **A theme `init` didn't find** (3): itskai.me imports `createTheme as createMantineTheme` and builds its theme in a function, so its custom `primary` color wasn't read and `--mantine-color-primary-filled` and its kin were called unknown.
- **Set at run time** (1): OpenTofu's code blocks get `--prism-color` from an inline style.

**MedBrains' Mantine app.** `init` wrote two configs for MedBrains, its Docusaurus docs and its Mantine apps, and the round's script checks the first. The apps were then checked too, under both builds (the same 43 errors and 148 warnings), and an eighth reader judged 18 drawn from them. Five of 10 errors were right, three of them colors that can't be read in its default dark scheme. Four findings were false because the design system sets its scales as the page runs, and `init` said so, yet the suggestions still give Mantine's own values: 24px is `spacing-xl` there, not `lg`, and 12px isn't `font-size-xs`. Those apps aren't in the table above.

`init` also read UP-admin's theme from a test mock, `__mocks__/MockContexts.tsx`, beside the real one. It had no findings, so nothing came of it here.

Data in `offplumb-rounds/unseen14`.

#### What unseen14 found, fixed

Three of those were the check's, and are fixed. A fourth was `init`'s:

- **Emails written in React.** A file that imports an email library's components (`@react-email/components`, JSX Email, MJML's React bindings) is an email template, and its findings are set aside as an HTML email's are.
- **A theme made with `createTheme` under another name.** itskai.me writes `createTheme as createMantineTheme` and calls it inside a function. A call under the imported name is read now.
- **Names handed on with `export *`.** MedBrains' theme imports its scales from a file that writes `export * from "./tokens.js"`, where the file is `tokens.ts`. Both are followed now, so its spacing and font sizes are its own and not Mantine's.
- **A theme handed to tests.** `init` leaves out `__mocks__`, `test-utils`, fixtures and `.mock` files, as it did tests and stories. UP-admin's mock and OpenTAKServer UI's test helper had been read as themes.

Its theme's gray ramp is built by a function that can't be read, so MedBrains still gets Mantine's grays for those names. Forgetting a default wherever a theme's value can't be read was tried, and dropped: on MedBrains it took away two errors judged right, a gray used where a scheme token belongs and a light box that can't be read in dark, to take away one judged false.

This is a re-count on the three rounds still installed, 64 projects, with the build before the change and after it. unseen10, 11 and 12 couldn't be rerun: their packages were removed for space.

| Round | Errors right before | After |
| --- | --- | --- |
| unseen9 | 85 of 137 | 85 of 137 |
| unseen13 | 71 of 105 | 71 of 105 |
| unseen14 | 45 of 87 | 45 of 78 |

The re-count finds one fewer of unseen14's judged errors than the round did under both builds: a Noeko error has a warning on the same line with the same value, and the join keeps the warning. Three projects changed, and every change was a finding going: itskai.me's nine errors on its `primary` color, and the emails of itskai.me, the Registry and Impactful Events (16 errors and 24 warnings). Nine of those errors had been judged, all wrong. No finding was added.

MedBrains' Mantine apps, checked apart, went from 43 errors to 99, and readers hadn't seen 58 of them, all sizes now equal to a step of its own scale. A reader judged the nine drawn: seven drift, and two taste (a specimen page with a rhythm of its own, and Storybook's frame). The answer key (88% of 41) and the kit (54 of 68) are unchanged.

Data in `offplumb-rounds/fixes15`.

#### A fresh round for the unreleased fixes: unseen15

Twenty-four projects nobody had checked, with the configs `offplumb init` wrote, under the current build (cde51f0, with e2eec5b's fixes) and the one before them (34453f1). Four were picked as Mantine apps that also send emails written in React, so that the email fix could come up: bknd, AusSpeedruns, Onyx and a Salvation Army app from Code the Change YYC. Sixteen are other Mantine apps: Prometheus' Alertmanager UI, Job Hunting, Boats Animator, TG Collector, Kakehashi, a Hashnode clone, Heimdallr, Paideia LMS, reVISit, MatchExec, Cognipeer's console, LXCat, Metabase's Shoppy, Amplify GenAI, Drafto and Cadara. Four are docs sites: pnpm's, Babel's (Docusaurus), Vue's (VitePress) and Better Thermostat's (Starlight). Nineteen had findings. Onyx and Amplify are on Mantine 6 and TG Collector on 5, which have no CSS tokens, and pnpm's site no longer uses Docusaurus, so `init` found no system. Paideia stopped the check under both builds (below). Seven readers judged 234 drawn as before, from the source alone.

| | Right |
| --- | --- |
| Errors | 47 of 124 |
| Sizes | 36 of 89 |
| Unknown tokens | 4 of 15 |
| Colors | 7 of 20 |
| Warnings | 8 of 110 |

Errors were right 38% of the time, against 52% in unseen14 and 66% in unseen13.

The fixes barely came up. The two builds reported the same findings in every project. The only difference was in Cadara: the old `init` read a theme from an end-to-end test fixture and the new one left it out, with the same findings either way. The emails didn't come up because none of them had a finding under either build. AusSpeedruns' and the Salvation Army app's emails keep their styles in an object passed as `style={styles.body}`, which the check doesn't read, so there was nothing to set aside.

Six of the right errors were bugs: tokens that don't exist (LXCat's `--mantine-fontsize-md` and `--mantine-color-hover`, MatchExec's `--mantine-primary-color`, Vue's `--c-text`), a native input's border hard-coded to Mantine's light border in an app that starts dark, and a fixed `gray-3` guide line that stays pale in dark mode. The other 41 were drift, nearly all sizes from Mantine's scale written by hand in apps that use the scale elsewhere: AusSpeedruns, MatchExec and reVISit had 29 of them.

What was wrong (77):

- **Values that match a token by chance** (25): Shoppy's themes, a Hashnode clone that styles with Tailwind, and Cadara write their own pixels throughout and hardly use Mantine's variables (Shoppy three times, the clone never). The rule that makes a size a warning where a project never uses its scale didn't catch them: the clone writes nine font sizes, one short of the ten it asks for, and Shoppy and Cadara use a token once or twice (below).
- **Parts of the repository that aren't the Mantine app** (21): `init` set Job Hunting's styles to the whole repository, so its browser extension came in: a stylesheet injected into job sites, an admin built on antd, and a Lit component (11). Kakehashi's config takes in its web app, which has its own `--space-*` and radius tokens in `web/tokens.css` and no Mantine variables (7), and its React Native screens, where a CSS variable can't be used at all (3). Two of Kakehashi's right errors were right for the same reason: the fix is `--space-md` from `web/tokens.css`, not the Mantine token the claim names.
- **A theme package not read** (11): Vue's docs replace VitePress's default theme with `@vue/theme` (`import { VPTheme } from '@vue/theme'`), which declares the `--vt-*` names. `init` read VitePress's default variables instead, so 11 of the 15 unknown-token errors were names that theme declares.
- **Colors that needn't follow the theme** (6): text on a fixed red card, a pale outline on a nav that's always dark purple, a map popup that's always white, light-only Metabase themes, and a plain blue focus ring.
- **A token of the same value with another job** (5): a body line height equal to the `xs` line height, a logo's 14px, a corner derived from the logo's.
- **Code that isn't shown, or shown before the styles load** (5): a demo nothing imports, a dev page, a study's stimulus, a branch that renders without the Mantine shell, and a server-rendered loading screen.
- **Not a design value** (4): a 4px corner that makes an 8px dot round, a padding cancelled by a negative margin, a calibration square that must be black.

**Paideia stopped the check.** Its `root.tsx` has a stylesheet link written as a template string, `` href={`https://…/github.min.css`} ``. The check finds CSS templates with `` /\bcss`/ ``, and `\b` matches after the dot, so the `` css` `` at the end of the URL was read as the start of a CSS template, and its parse error stopped the whole check. Both builds have it.

Data in `offplumb-rounds/unseen15`.

#### What unseen15 found, fixed

Three of the four were fixed in [18c4f61](https://github.com/lelandcrangel/offplumb/commit/18c4f61):

- **A URL ending in `.css` no longer stops the check.** A `` css` `` straight after a name, a `.` or a `$` isn't the start of a template now, and a template that won't parse as CSS is left out of a file's tokens instead of stopping the check. Paideia now runs: 38 errors and 46 warnings. A reader judged the 10 errors and 9 warnings drawn as before. Seven errors were right: two bugs, an outline in `purple`, which Mantine has no palette for, and five drift, Mantine's light grays written in by hand in an app with a dark theme. One warning was right: a table's total row forced to `gray-0`, which is near-white in dark mode too.
- **A VitePress theme package is read.** Where a site's theme doesn't extend VitePress's default theme and imports another package's (`import { VPTheme } from '@vue/theme'`), `init` reads that package's stylesheets in place of the default's. Vue's docs went from 70 errors to 3. The 11 unknown-token errors judged false are gone, and the bug, `--c-text`, is still there.
- **`init` keeps to the code that uses Mantine.** A Mantine app is now a folder whose code imports from `@mantine/` or whose stylesheets use a `--mantine-` variable. In a workspace that keeps every package's dependencies at its root, the config covers the packages that do: Job Hunting's is `apps/server-ui/src`, not the whole repository. Its errors went from 99 to 13 and its warnings from 249 to 40. Eleven judged errors went, all false, and so did one judged warning that was a bug: `--lightgray`, which the browser extension uses and nothing declares. Where nothing uses Mantine, `init` writes no Mantine config and says why. Kakehashi and Drafto have Mantine only because BlockNote's editor brings it. Kakehashi's 522 errors and 7,209 warnings went: 14 judged errors, 2 of them right, both drift where the fix is its own `--space-md`. Drafto's one warning went too; it was judged false. One project from unseen14, Konkrad CMS, is the same case: its 40 warnings went, and none of the four judged was right.

The fourth, values that match a token by chance, is left as it is. The rule that makes such a size a warning asks for ten values written in and no token, and the misses were just past either edge: the Hashnode clone's nine font sizes, Shoppy's radii with two tokens, Cadara's spacing with one. The rounds before this one don't back moving either edge. Errors on a scale with five to nine values written in and no token were right 17 times in 38, near the rest. Errors where a token was used once or twice were right 40 times in 60, so a token or two is a good sign that the scale is taken up. A project with no size token anywhere had only two errors before, both right. Moving an edge would fit this round and no other.

This is a re-count on the rounds still installed, 64 projects, with the build before the change and after it. unseen13 couldn't be rerun: its packages were removed for space.

| Round | Errors right before | After |
| --- | --- | --- |
| unseen9 | 85 of 137 | 85 of 137 |
| unseen14 | 45 of 78 | 45 of 78 |
| unseen15 | 47 of 124 | 45 of 88 |

No error was added anywhere but Paideia's. A re-count is on findings the changes were made from, so the next fresh round is what says whether they hold.

Data in `offplumb-rounds/fixes16`.

#### The first round run by agents: unseen16

Thirteen projects nobody had checked, with the configs `offplumb init` wrote, under 0.8.5's rules (95aaad8) and the build before 0.8.5's fixes (040d20e). Six are Mantine apps: Publa, a TorBox client, SHM's client, JustJot, a Tesla dashcam viewer and the SMX config tool. Two are Docusaurus sites (Nightbot's and Golioth's docs), two Starlight (Enact's docs and ada-url's site) and three VitePress (Vala's, MagicMirror's and LaraDumps' docs). Nine had findings. JustJot, Nightbot, Vala and ada-url had none, and LaraDumps only warnings. 87 findings were drawn as before and judged from the source alone.

This round was the first run by the agents in `.claude/agents`. Picking, installing and running the builds were scripts, as before. Three `offplumb-reviewer` agents judged, each a Claude Code process of its own (`scripts/agent.sh`). A hook let them read only each project's `judge-<project>.json` and source, and write only `judged-<project>.json`. It stopped one from listing the folder of every round. `round-score.mjs` scored the labels. An `offplumb-fixer` agent then fixed one group in a worktree of its own.

| | Right |
| --- | --- |
| Errors | 20 of 33 |
| Sizes | 17 of 24 |
| Colors | 3 of 9 |
| Warnings | 8 of 54 |

Errors were right 61% of the time, against 38% in unseen15 and 52% in unseen14. The round is smaller than those, so that comes with a wide margin. The two builds reported the same findings in every project, so 0.8.5's fixes didn't come up either.

All 20 right errors were drift, nearly all Mantine sizes written by hand in apps that use the scale elsewhere: the TorBox client 6 of 8, Publa 5 of 9, the dashcam viewer 5 of 6, SHM's client 4 of 6. Two warnings were bugs, both contrast in Enact's docs: an orange header and yellow-green parameter names, each about 2:1 on the light page.

What was wrong (13):

- **Parts that aren't on the system** (4). Publa loads Mantine's CSS only in its `(admin)` route group, so its public pages never have Mantine's tokens (2, fixed below). Also a hand-made copy of Telegram's login button, and MagicMirror's copy of VitePress's own button defaults.
- **Colors that needn't follow the theme** (4): Publa's admin, which is only light (2), white text on Enact's footer, which is slate in both themes, and the TorBox client's icon rail, which is always dark.
- **A token of the same value with another job** (3): two line heights of 1.4 matched to Mantine's `xs`, and a 2px corner on a drawing of a switch.
- **Never drawn** (2). SHM's `App.css` is the one Vite's template writes, and nothing imports it, but its `#root` rule wasn't set aside. Golioth's root footer color is always replaced by Docusaurus's `.footer` rule.

Data in `offplumb-rounds/unseen16`.

#### What unseen16 found, fixed

The fixer took the clearest group, Publa's public pages. In a Next.js app router, a layout wraps only the routes in its folder. Publa's `app/(admin)/layout.tsx` renders a shell that imports `@mantine/core/styles.css`, so the routes beside `(admin)` get none of Mantine's tokens, and their sizes were errors for not using them. Now a file under a Next.js `app/` folder is set aside, as a page that loads no stylesheet is, if three things load no stylesheet the config reads and none from the system's package: the file itself, every file in `app/` that imports it, and every layout and template from its folder up to `app/`. Each is followed through everything it imports. If an import can't be followed, it counts as loading the system. Files outside `app/` are left alone, since both sides may use them.

In unseen16 only Publa changed: 22 errors and 36 warnings became 16 and 28. Errors right went from 20 of 33 to 20 of 31, and warnings from 8 of 54 to 7 of 52. The warning lost was judged right: a `#888` on the category page, which the reader called drift from the frontend's own `--color-text-secondary`. That frontend is a system of its own that the config doesn't read, so the check can't say so either way. The key (88% of 41) and the kit (54 of 68) didn't move. On the 52 projects still installed from rounds 12, 17 and 18, the build before and after reported the same findings, since none is a Next.js app with a route group like Publa's. Publa was this round's only one, so this is a re-count of the case the change was written for, and only a fresh round with more app-router apps can say whether it holds.

Data in `offplumb-rounds/unseen16` (the fixer's re-count in `fixer/`, the lead's own in `recount-lead/`) and `offplumb-rounds/fixes17`.

#### A stylesheet nothing imports, in a TypeScript project

The other never-drawn finding was SHM's `App.css`, the one Vite's React template writes. A stylesheet nothing imports or links is set aside, unless the code puts stylesheet names together or loads them by a pattern (`*.css`), since then any of them may be loaded. SHM's client, like many Vite projects, keeps `declare module '*.css' { ... }` in `vite-env.d.ts`. That gives stylesheets a type and loads none, but it matched the pattern, so no stylesheet in the project was ever called unimported. The `#root` rule having no class wasn't the cause: the check of whole files never ran. Now what `declare module` names is left out before looking for a pattern. A real one, such as `import.meta.glob('./*.css')`, still counts. This fix was made by hand, following `.claude/agents/offplumb-fixer.md`.

In unseen16 only SHM's client changed: 13 errors and 39 warnings became 11 and 26, all in `App.css` and `index.css`, both left from the template and imported by nothing. Errors right went from 20 of 31 to 20 of 30, and warnings from 7 of 52 to 7 of 49. All four judged findings that went were judged false, three of them for the same reason. Against the round as judged, that's 20 of 33 → 20 of 30 for the two fixes together, and `round-score.mjs` exits 0. The key (88% of 41) and the kit (54 of 68) didn't move.

Of the 56 projects still installed from rounds 12, 17 and 18, the 44 that `init` writes a config for gave the same findings before and after, except Feishin. It has the same `declare module '*.css'`, and six findings went, all in `ag-grid.css`. Feishin no longer depends on AG Grid, and nothing loads that file. One of the six, feishin-1, was judged drift in round 12: a 0.5rem margin where the theme has a spacing token. So in round 12 errors right went from 69 of 107 to 68 of 106. The reader judged whether the value should be a token, not whether the rule is ever drawn, and the label stays as it is. Setting aside rules that never apply has cost right errors before, in f1b4515. Rounds 17 and 18 didn't change. On those three rounds `round-score.mjs` exits 1 with the build before as well, from earlier fixes and from projects no longer installed, so it can't speak for this change there. This is a re-count of the case the fix was made from. Only a fresh round can say how often a TypeScript project's unimported stylesheets are drift that matters.

Data in `offplumb-rounds/unseen16` (`fix18/`, and `fix18-before/` with the build before) and `offplumb-rounds/fixes18` (each round's `-old` and `-new` folders, for `--recount`).

#### A fresh round for the route and `declare module` fixes: unseen17

Twenty-four projects nobody had checked, with the configs `offplumb init` wrote, under the current rules (eb0f22e, with both fixes) and 0.8.5's (b4c45e1). Twenty are Mantine apps, picked for the fixes. Twelve are Next.js app-router apps: Ganymede's frontend, Prometheus's docs site, the ESPHome editor, splt, Metaplex's Core UI, Relatle, SafeInsights' management app, OwlRecruit, BuildTheEarth's web apps, and three with route groups like Publa's (a residency portal, Algobet and Candid English). Eight are Vite apps: CLI Manager, CC Mate, Webhook Tester, TyX, EditSVGCode, CodeBloom, Truthy and LinkQ. Two are Docusaurus sites (DevDojo and lailai0916's blog) and two VitePress (a CMS's docs and Linho's notes). Twenty-three had findings; the CMS docs had none. Ten installed only by hand: four keep their app in a folder of its own, and pnpm 11 and Yarn 4 needed older or different flags.

The two builds reported the same findings everywhere but Candid English, where the route fix set aside one error: an 18px font size on a landing page in a `(landing)` group whose layout loads Tailwind and not Mantine. Judged blind beside the rest, it was taste, "outside the system". The `declare module` fix changed nothing. Algobet's route groups each load Mantine's stylesheet in their own layout, so nothing there is outside it.

Four readers judged 212 drawn findings from the source alone, as before. The agents in `.claude/agents` couldn't run as processes of their own this time, since the only Claude Code here with `--agent` is the desktop app's, which waits for a sign-in when started headless. So the readers were subagents of the lead session, each given `offplumb-reviewer.md` and told which files they could open. The hook that holds the reviewer to that didn't apply to them. One had no search tools and judged two "declared nowhere" claims from reading. The lead checked both against the installed packages, and both labels held.

| | Right |
| --- | --- |
| Errors | 38 of 82 |
| Sizes | 30 of 65 |
| Colors | 5 of 13 |
| Unknown tokens | 3 of 4 |
| Warnings | 12 of 130 |

Errors were right 46% of the time, against 61% in the smaller unseen16 and 38% in unseen15. Under 0.8.5 it would have been 38 of 83. Five were bugs: two misspelled tokens in BuildTheEarth (`--mantine-color-gray-200`, a shade Mantine doesn't have, and `var(-root-header-height)` with one dash), VitePress's `--vp-c-text` in Linho's notes, which doesn't exist, a hover in CodeBloom's forced dark scheme at about 2.4:1, and a link color in Prometheus's docs that a double inversion leaves dark on the dark page. The rest right were drift, nearly all Mantine sizes written by hand in apps that use the scale everywhere else: CodeBloom 8 of 11, OwlRecruit 5 of 12, Algobet 4 of 4, Prometheus 4 of 4.

What was wrong (44):

- **Values that match a token by chance** (27). Hand-written sizes in stylesheets that keep their own scale, where Mantine's token only shares the value: CLI Manager 12 of 14, all in plain CSS with its own line heights and spacing; Ganymede 7 of 8, a chat and a queue each with a pixel scale of their own; EditSVGCode and TyX. The unused-scale rule didn't take them, since each project uses a token or two somewhere. This was unseen15's biggest group too.
- **A size for another job** (9): a line height that a token meant for larger text shares, an icon, a logo wordmark, a glyph in a button, a math field. CLI Manager also sets Mantine's font sizes as the page runs from a user setting, so 18px isn't its `lg`.
- **Next.js's `global-error.tsx`** (2). In an app router it replaces the root layout and renders its own `<html>`, outside the provider and the stylesheet, so OwlRecruit's plain sizes there are right. The route fix looks for layouts above a file and doesn't know this one has none.
- **An app that is only light** (2). OwlRecruit never sets a dark scheme or lets anyone pick one, but `init` wrote light and dark themes, so two pale gray borders were called errors for a dark page it never shows.
- **The rest** (4): DevDojo's search box, styled white in both themes, so its pale borders are meant; a Vite template's leftover root background that Mantine paints over; a hook toast in CLI Manager with its own fixed palette; and a crawler fallback in EditSVGCode that browsers never see.

So the fixes this round was for hardly came up: one finding, judged taste, in a project with a route group, and none from `declare module`. OwlRecruit is the only project with one, and none of its findings are in a stylesheet at all: they're in its components' inline styles. What came up most is what came up in unseen15: a value that equals a token in a project that keeps its own scale. Data in `offplumb-rounds/unseen17`. The 0.8.5-only finding and its label are in `old-only-hidden.json` and `old-only-judged.json` there, outside the score.

#### Fixing what unseen17 found

Three fixes, one for each cause unseen17 found that the rules could tell apart.

- **Next.js's global error page.** `app/global-error.tsx` replaces the root layout, so the route check no longer looks for layouts above it: it's set aside unless it loads the system's stylesheet itself.
- **Apps that are only light.** `init` now looks for anything that turns a Mantine app dark: a `defaultColorScheme` or `forceColorScheme` other than `light`, `useMantineColorScheme`, a color scheme manager, or a stylesheet that styles the dark scheme. Where there's none, the config has the light theme alone. Of the 84 Mantine projects still installed from five rounds, 11 got one theme; a search of each for a dark scheme found none that Mantine would show.
- **Values that match a token by chance.** This one was measured before it was written. Every judged size error the build still called an error, 292 across rounds 12 and 17 to 20, was tagged with what its file and project do: how many of the scale's tokens they read, how many of their sizes no token has, whether the file reads any of the system's tokens, whether it gives a component a step (`p="md"`). No single count split right from wrong well. A project's token count lost about as many right errors as wrong ones, and a file's own scale (the rule since 0.8.4) already took most of what it could. What separated them best: a file that reads none of the system's tokens, gives no component a step, and writes at least one size no token has. Size errors in such files were right 15 times in 48, against 150 in 244 for the rest. Those are warnings now, with a note saying why.

Counted again on the same judged findings ([RUNS.md](RUNS.md#re-counts)), the three fixes took 32 errors away and 6 of them were right, all six from the chance-match rule:

| | Errors removed | Of them right |
| --- | --- | --- |
| Chance matches | 22 | 6 |
| `global-error.tsx` | 2 | 0 |
| Light only | 8 | 0 |
| All | 32 | 6 |

Errors went from 232 right of 414 (56%) to 226 of 382 (59%). The light-only fix also took away three warnings judged drift, primitive grays a single theme can't get wrong. The key stays at 88% of 41 and the kit at 54 of 68.

Two things limit what this says. It's a re-count on the findings the rule was drawn from, so it isn't evidence until a fresh round agrees. And it misses the chance matches unseen17 had most of: CLI Manager's and Ganymede's stylesheets each read a Mantine token or two, so the new rule leaves them errors. In unseen17 itself it took two errors, both right. Data in `offplumb-rounds/habits` (the measurement) and `offplumb-rounds/fixes19` (the re-count).

#### A fresh round for the unseen17 fixes: unseen18

24 projects no round had used, all on Mantine, chosen to bring up the three fixes: nine Next.js apps with an `app/global-error.tsx`, seven other Next.js apps and eight Vite apps. dhis2 and Indiebase were checked as their Mantine app as well as their docs. The old side is 5617191, the build just before the fixes. Since the fixes only take errors away, readers also judged 39 errors drawn from those only the old build had, numbered among the rest so nothing marked them out, and kept out of the score.

The same four in-session readers as unseen17 judged 307 findings from the source. One had no search tools, and labeled one finding false because it thought a CSS module was never imported. A search found five components that import it and use the class; told that, the reader judged it again as taste.

| | Right |
| --- | --- |
| Errors | 57 of 122 |
| Sizes | 32 of 81 |
| Colors | 22 of 38 |
| Unknown tokens | 3 of 3 |
| Warnings | 11 of 144 |
| Errors only the old build had | 3 of 39 |

Errors were right 47% of the time, against 46% in unseen17. The three fixes took 1337 errors down to 943, and of the 39 drawn from those, 3 were right:

| Fix | Errors it took | Drawn | Right |
| --- | --- | --- | --- |
| Chance matches | 368, 345 of them in Codeplug Studio | 22 | 3 |
| `global-error.tsx` | 12, in CLEAR and Micromanage | 9 | 0 |
| Light only | 19, in the Diaper Bank's app and Logify | 8 | 0 |

So both of the smaller fixes held on code they hadn't seen: every error they took was wrong. A third global error page, dhis2's, imports Mantine's stylesheet itself and is still checked, as it should be. The chance-match rule took mostly wrong errors too (19 of 22), and the three right ones it lost were hand-written sizes in apps that use the scale in other files: a 2rem padding in RegionRiders, a 1rem font size in Moonlit, and a 10px radius in Codeplug where its own `--dsv2-radius-panel` is 10px.

Seven errors were bugs: two misspelled palettes in Next Level Blog (`--mantine-color-grey-0` and `-grey-9`) and a pale orange link it forces in both themes, `--mantine-primary-color-hover` in Excalihub, which Mantine doesn't declare, two fixed pale borders in PetClan that show as bright lines in dark mode, and a near-black heading in a CLEAR modal that disappears on the dark one. Two more bugs were warnings: a near-white notice box in Codeplug's dark-only app, and a translucent navy card in Exponential that stays dark on the light theme. The rest right were drift: Excalihub 7 of 7, CLEAR 9 of 17, Codeplug 6 of 21, Exponential 5 of 11.

What was wrong (65):

- **Values that match a token by chance** (39). Still the biggest group. Most are in files that give components numbers, not steps (`gap={8}`, `mb={16}`): PetClan 6, Micromanage 4, Logify 2. The new rule looks only for steps like `p="md"`, so a file with numbers counts as not using the scale only if it reads no token either. Others are in stylesheets of projects that never use Mantine's spacing in CSS: Exponential's auth pages, Next Level Blog's element resets, CLEAR's page modules.
- **Another system beside Mantine** (part of the above). Codeplug Studio has its own `--dsv2-*` tokens for newer screens, with no line heights and a type scale of its own, so Mantine's suggestion is the wrong system there.
- **A value for another job** (14): line heights that equal a token meant for another text size (Moonlit, Joye, Codeplug, the Diaper Bank), colors on map markers drawn over tiles (Codeplug), and a white tile behind partner logos.
- **`next/og` images** (3). Moonlit's `opengraph-image.tsx` is rendered to a PNG, where no CSS variable exists. unseen9 found these too.
- **Never rendered** (3): two Codeplug components nothing imports, and Vite's leftover root background in Cloudflare D1 Viewer.
- **The rest** (6): a margin with no effect on an absolutely placed panel, a thumbnail's 2px radius, an 8px radius that makes a dot round, an emoji's font size, a gray in GBFR Logs' dark-only overlay, and a pale border in dhis2, whose app is light only. `init` kept its dark theme because a stylesheet copied from Mantine's UI examples uses `light-dark()`, though nothing lets the app turn dark.

Data in `offplumb-rounds/unseen18`. `old-only-hidden.json` and `old-only-judged.json` there are the 39 errors only the old build had, and `judge-input-all.json` and `judged-all-*.json` are the files as the readers saw them.

#### Sizes in projects that size their components by number

The biggest group unseen18 found wrong was chance matches, and the readers kept giving one reason: numbers are this codebase's way of sizing things (`gap={8}`, `mb={16}`), so a size that equals a token isn't a slip. It was measured before anything was written. Every judged size error the build still called an error, 348 across rounds 12 and 17 to 21, was tagged with how its file and its project give components sizes: by a step of the scale (`p="md"`), by a number in a prop (`gap={8}`, `p={rem(12)}`), or by a number in a style object (`fontSize: 12`).

The file was the wrong place to look. Errors in files that give components numbers were right 76 times in 114, better than the rest, and PetClan's and Micromanage's wrong ones were in files with more steps than numbers. The project was the right place, but only for stylesheets:

| Size errors | Project gives components numbers at least as often as steps | The rest |
| --- | --- | --- |
| In a stylesheet | 14 of 58 right | 68 of 124 |
| In code | 21 of 31 | 87 of 135 |

So a stylesheet's size that equals a token is a warning now in a project like that, with a note saying why, and one in code is still an error. It's a project that has steps at all: one with none, like a docs site on Infima, isn't counted. Six of the fourteen right ones were TorBox's; the wrong ones were spread over twelve projects, among them CLI Manager, Ganymede, Shoppy, LeagueManager, CLEAR, Moonlit and Next Level Blog.

Counted again on the same judged findings ([RUNS.md](RUNS.md#re-counts)), it took 31 errors away and 6 of them were right: three in Mantine DevTools' stylesheets, a line height in Markup's docs, and two in Logify. TorBox's stayed errors, since the build counts only the files a config reads, and there steps outnumber numbers. Errors went from 270 right of 475 (57%) to 264 of 444 (59%). The key went from 88% of 41 to 92% of 37: four errors judged wrong are warnings now, two in Mantine's own components, one in Spectrum CSS and one in Web Awesome. The kit stays at 54 of 68.

It doesn't touch PetClan's and Micromanage's chance matches, which are in code. Some projects weren't counted: another session cleared the rounds' installs while this ran, and Moonlit, Joye, Jupalyse, Micromanage, RegionRiders, Timely, dhis2, Indiebase and two of unseen17's had none left to check with. Like every re-count, this isn't evidence until a fresh round agrees. Data in `offplumb-rounds/numprops` (the measurement) and `offplumb-rounds/numfix` (the re-count).

#### A fresh round for the number-sizing fix: unseen19

24 Mantine projects no round had used, picked to bring the fix up. 250 apps that depend on `@mantine/core` were cloned and measured the way the build counts: 16 of the 24 give their components numbers at least as often as steps and write sizes in stylesheets, and 8 lean on steps, as a check. Nine keep the Mantine app in a subfolder. The old side is dc29032, the build just before the fix. As in unseen18, readers also judged errors drawn from those only the old build had, mixed in unmarked and kept out of the score.

Four in-session readers, each given the reader's instructions, judged 379 findings from the source. The session ran outside the repo, so the hook that keeps readers away from the reports and configs wasn't there; their instructions told them not to open those.

| | Right |
| --- | --- |
| Errors | 69 of 164 |
| Sizes | 24 of 99 |
| Colors | 27 of 46 |
| Unknown tokens | 18 of 19 |
| Warnings | 21 of 169 |
| Errors only the old build had | 4 of 46 |

The fix held. It took 2173 errors down to 902, 1271 of them stylesheet sizes (1081 in GameNode's clients alone, all 133 of LaraCollab's), and of the 46 drawn from those, 42 were wrong. The four right ones were a 12px font size in a shared view of GameNode's, where its own design notes ask for Mantine's scale; an 8px button radius there that stays round in a theme that squares every other button; a 20px gap in Linka's forms that its other stylesheets write as `--mantine-spacing-lg`; and a line height in SpaceshipIdle that repeats the one its theme sets for `sm`.

Errors were right 42% of the time, against 47% in unseen18, because the size errors left are worse. Unknown tokens were right 18 times in 19, and colors 27 in 46. Eighteen errors were bugs: nine in GameNode, which writes `--mantine-colors-gray-0` where Mantine's name is `--mantine-color-gray-0`, so the color is lost; three misspelled or undeclared tokens in Puraxyz and two in Runestone (`--rs-radius-full`, where its scale has `--rs-radius-pill`); three fixed light colors in OpenGrades that show as bright lines or unreadable text in dark mode; and a `#666` note in HouseGig that's hard to read on its dark page.

What was wrong (95):

- **Sizes in code** (45 of 48 wrong). In projects that give components numbers as often as steps, size errors in code were right 2 times in 42: Flock 17 of 20 wrong, then Quanta, SwitchHosts, VolSeg and Flow. The readers gave the reason the fix was made for, but about `style={{ … }}`: numbers are how these projects size things. The measurement behind the fix found the opposite in code (21 of 31 right over seven rounds), so this needs measuring over every round before anything changes.
- **Sizes in stylesheets** (30 of 51 wrong). Another system beside Mantine: Puraxyz's `--text-*` sizes (still errors, since its config reads only `vr/web`, where steps lead), Runestone's `--rs-*` tokens, Wikisim's `--hgap` and `--vgap`. Prose heading scales in OpenGrades and Runestone, a file of EASI's with its own small scale, and AeroTizen's layout module.
- **Line heights**, in code and stylesheets both, were wrong 13 times in 13: each equals one of Mantine's, in projects that never use them, such as CodeMirror's 1.6 in Skillful.
- **Colors** (19 of 46 wrong). Flow's block-editor previews and WordPress panels keep their own light palette (5), Flock's crash page and its macOS-style window buttons have fixed colors on purpose (5), and the rest are artwork, a brand button, a hazard sign and a status light with colors of their own.
- **An unknown token** (1): a tooltip class nothing uses.

Data in `offplumb-rounds/unseen19`. `cand/`, `cand-meta.json` and `cand-measure.json` are the candidates and how each was picked; `old-only-hidden.json` and `old-only-judged.json` are the 46 errors only the old build had, and `judge-input-all.json` and `judged-all-*.json` are the files as the readers saw them.

#### Size errors in code, and line heights

Unseen19's size errors in code were right 3 times in 48, against 21 of 31 in the measurement behind the number-sizing fix, so they were measured again over every round, 214 judged size errors in code that the build still calls errors. Taken together they were right 111 times in 214. In projects that give components numbers at least as often as steps, 18 of 67 were right, against 93 of 147 in the rest, but that's mostly unseen19: Flock, Flow, SwitchHosts, VolSeg and Wikisim had 31 wrong and none right, while Mantine DevTools, Markup, DashCam and SunoDL, with the same habit, had 11 right of 14. Nothing else split them. Neither the file's own habit, nor `style={{ … }}`, nor a bare number on the line, nor how far numbers lead (1.2 times the steps in Flock, 1.15 in DevTools) told right from wrong, so sizes in code are left as they are.

What did split was the property. Line heights, in code and stylesheets both, were right 5 times in 49 over seven rounds, and never more than twice in a round. Each equaled one of Mantine's (1.4, 1.45, 1.55, 1.6, 1.65), and the readers kept saying why it was chance: a line height goes with the text it sets, Mantine's go with font sizes of their own, and 1.6 is also CodeMirror's, a prose default, anyone's. The five right ones paired a font size with its own line height, such as a `size="xs"` text at 1.4, Mantine's line height for `xs`.

So a line height that equals only tokens a package sets, from `node_modules`, is a warning now, with a note saying why. A system's own line heights are still errors: in the answer key, written-in copies of them were drift 4 times in 5 (Mantine's own components, Shoelace, Vaadin, Web Awesome), and the key stays at 92% of 37. The kit stays at 54 of 68.

Counted again on 32 projects with judged line-height errors ([RUNS.md](RUNS.md#re-counts)), with their installs put back first, it took 148 errors and only line heights. Of the 49 judged, 47 are warnings now, all five right ones among them; the two left are in projects that declare a line height of their own with the same value. Size errors went from 214 right of 447 (48%) to 209 of 400 (52%), and unseen19's errors from 69 of 164 to 69 of 151. Like every re-count, this isn't evidence until a fresh round agrees. Data in `offplumb-rounds/codesizes` (the measurement) and `offplumb-rounds/lhfix` (the re-count).

#### A fresh round for the line-height change: unseen20

The line-height change was tested on 23 Mantine apps no round had used, from the candidates unseen19 cloned and left. Seventeen write line heights equal to Mantine's, the case the change is for; six write none, as controls. PrintIT is on Mantine 6, which has no CSS tokens, so 22 were checked. The rules were at [9f9717a](https://github.com/lelandcrangel/offplumb/commit/9f9717a), against [a95fc89](https://github.com/lelandcrangel/offplumb/commit/a95fc89) for the old side. Four in-session readers judged 252 findings blind, with 18 errors only the old build had drawn in among them; as in unseen19, the session ran outside the repo, so their instructions, not the hook, kept them from the reports and configs.

| | Right |
| --- | --- |
| Errors | 29 of 95 (31%) |
| Sizes | 15 of 54 |
| Colors | 13 of 27 |
| Unknown tokens | 1 of 14 |
| Warnings | 18 of 149 |
| Errors only the old build had | 1 of 18 |

The change held. It took 35 errors, all line heights, from 389 to 354, and of the 18 drawn, the readers found 17 wrong: 13 for the reason it was made for, a line height chosen for its text that equals Mantine's by chance (1.6 on monospace output, 1.65 on 13px prose), and four in code that never renders. The right one is Hat's `size="xs"` text set to 1.4, which is Mantine's line height for `xs` already. Illithid's two line heights stayed errors, since its theme sets its own, and both were judged taste.

Errors were right less often than in any round since unseen8, and most of it is one thing:

- **Code that never renders** (24 of 66 wrong). Zhizhi's pages that no route reaches import stylesheets full of undeclared tokens (`--sp-8`, `--fs-h3`, `--dur-base`): 13 errors, and the reason unknown tokens were right only once in 14. Qclaw's `LoadingScreen` and `LogViewer` are components nothing imports (7), and OpenStroid's settings stylesheet has classes no component uses (4). The build already sets aside stylesheets nothing imports and Next.js routes no layout loads, but not a component or page nothing reaches from the app's entry.
- **Sizes chosen one at a time** (21). QuizApp (9), Hat and Illithid write sizes as numbers, and a 12px label or a 14px icon letter equals a token by chance.
- **Outside the system** (11): ClinCalc's print and preview styles, LibreRambox's and PatentWB's own looks. **Another job** (6), **one theme** (3) and a wrong pairing (1) make up the rest.

The bugs: Hat's QR code border uses `--mantine-color-border`, which Mantine doesn't have, so it draws nothing, and AgentCS's preview canvas is `#f8f9fa` in the dark scheme. Colors were drift more often than not, mostly Mantine's palette or the theme's own shades copied as hex (ComfySpaces' `#868e96`, `#51cf66` and `#ff6b6b`, FitRepacks' `brandDark` shades).

Data in `offplumb-rounds/unseen20`.

#### Code nothing renders

Unseen20's biggest group of wrong errors was code that never renders, so the check now follows a React app's imports from its page. Where the app's page is an HTML file that loads its code (Vite, Electron, Tauri) or Create React App's `src/index`, every import is followed from there: lazy routes, aliases from the TypeScript and Vite configs, `.js` names for TypeScript files, globs and paths built under a fixed folder. Stories count as entries, since Storybook renders them, and so does any file a top-level config names. A finding in a file none of that reaches is set aside like one in a stylesheet nothing imports: a warning, kept for `--strict`, saying to delete the file if it's left over. Where an import can't be followed, or a framework loads files by where they are (Next.js, Remix, file-based routers, auto-imported components), the whole app counts as rendered. Of 232 Mantine React packages in the rounds, it can tell for 71.

Across every judged round it sets aside 49 judged findings. Each file was checked by hand, and none is reached: Zhizhi's unrouted pages (18), Qclaw's `LoadingScreen`, `LogViewer` and a page only a test reads as text (13), and before unseen20 TapCanvas's agent panels, Surmai's `UserButton` whose only use is commented out, Veritas's `PromptRegistry`, SHM's `index.css` and `App.css`, and HouseGig's carousel (16). Readers judged 45 of them wrong. The four judged right, AssetMgr's `TriageFacets`, Hat's `PartyModifierCard` and two Veritas warnings, are in files nothing imports, which their readers didn't check; they're counted as lost all the same. None of the errors set aside before unseen20 was judged right (0 of 5).

OpenStroid's four were a separate miss. Its settings page writes `id={`settings-${id}`}`, and the unused-class check took `settings-` as the start of class names built as the code runs, which kept every `.settings-*` rule as used. A name built for an `id`, `key`, `htmlFor`, `name`, `href` or a `data-` or `aria-` attribute, or after `#`, doesn't count as a class prefix now.

Counted again with every installed project of rounds 12 and 17 to 23, 70 configs ([RUNS.md](RUNS.md#re-counts)), it took 178 errors and added nothing: 160 in code nothing renders (Zhizhi 148, Qclaw 8, Flock's three modals and status light that nothing imports, HouseGig's carousel) and OpenStroid's 18. Unseen20's errors go from 29 right of 95 (31%) to 29 of 71 (41%), its warnings from 18 of 149 to 17 of 134, and unseen19's errors from 69 of 164 to 69 of 163, the one taken being HouseGig's, judged taste. Like every re-count, this isn't evidence until a fresh round agrees. Data in `offplumb-rounds/unrendered`: `measure.mjs` and `rows.json` for the judged findings, `coverage.mjs`, and `run.sh` and `join.cjs` for the re-count.

#### A fresh round for code nothing renders: unseen21

The change was tested on Mantine apps no round had used, from the candidates unseen19 cloned and left. Each was measured first with the new build's `unrendered()` on its sources alone, and 24 were drawn by seed: 16 where it sets files aside, the 4 where it can tell and sets none aside, and 4 where it can't tell, two of them Next.js. In those 24 the change took 12 warnings and no error, because most of the files it sets aside there are main-process code, scripts and tests, which hold no findings. So nine more were added before anything was judged: every unused candidate where it sets aside at least two interface files (a stylesheet, or a file that imports Mantine). The two groups are counted apart below. Of the 33, 30 had findings. The rules were at [c567dd4](https://github.com/lelandcrangel/offplumb/commit/c567dd4), against [e28c43c](https://github.com/lelandcrangel/offplumb/commit/e28c43c) for the old side. Four in-session readers judged 301 findings blind, with 30 findings only the old build had drawn in among them: warnings as well as errors this time, since only one was an error. As in the last two rounds, their instructions, not the hook, kept them from the reports and configs.

| | Right |
| --- | --- |
| Errors | 20 of 97 (21%) |
| in the 24 drawn | 11 of 63 |
| in the 9 added | 9 of 34 |
| Sizes | 7 of 78 |
| Colors | 9 of 15 |
| Unknown tokens | 4 of 4 |
| Warnings | 9 of 174 |
| Findings only the old build had | 1 of 30 (the one error: wrong) |

The change held, and did little. Across the 33 it took one error of 318 and 52 warnings of 2,453, and added nothing. Of the 30 drawn, readers judged 29 wrong, nine of them as never rendered (Mooreseditor's `DataSidebar` and `App.css`, Quantframe's `RivenPreview` stylesheet) and the rest as taste or false for what the value was. All 13 files were checked by hand and none is reached: Govee Bar's `LightList`, `LightItem` and `Footer`, Homm5 Runtime's repack panel, whose only use is commented out, and its cost editor, Chemdah's `AgentProperties` and `ApiCenterModal`, Autozone QA's `UsersNewButton`, and Sitesurf's two artifact components. The one judged right is a size in Sitesurf's `ArtifactToolMessage`, which nothing imports and its reader didn't check; it counts as lost all the same. So dead interface code is rarer than unseen20 made it look: there, two projects held 156 of the 160 errors the re-count took.

Errors were right less often than in any round since the fifth, and nearly all of it is sizes: 7 right of 78, where colors were 9 of 15 and unknown tokens 4 of 4. The readers' tags for the 77 wrong errors:

- **Outside the system** (33). Code that draws where Mantine's tokens don't reach or aren't the system: Kavynex's error fallback, which renders above `MantineProvider` (4), Echo's indicator window, which loads its own stylesheet and no Mantine (2), CDE's own interface around Mantine modals (3), Cursor Canvas's shim, which copies another product's look (3), and Latelier, which has its own tokens for gaps and writes padding and margins by hand (6).
- **A one-off value** (25) and **one decision** (11). A 16px padding or a 4px corner that equals a token in a project that writes every size of that kind by hand: MiCinema (5), Quantframe (8), Electron Scripts Creator, Personal APIs, Story Viz.
- **Small shapes**, under several tags: scrollbar thumbs (5: Drive Sonar, Electron Scripts Creator, Kavynex, Tablix, Quantframe), a radius of half the element's size that makes a circle or a pill (3: Latelier twice, Personal APIs), and 2px corners on swatches and bars.
- **Never rendered** (4), which the change doesn't reach: Mooreseditor's `SortableRow` in a package of its own that nothing exports, and rules in Electron Scripts Creator's theme stylesheet for Mantine components the app never uses. Tablix's is a select at opacity 0.

The readers differed as much as the rounds do: 3 right of 18 errors, 6 of 24, 2 of 30 and 9 of 25. Each had different projects, so the round can't say how much of that is the reader.

The bugs: Quantframe reads three tokens Mantine doesn't have (`--mantine-color-primary`, `--mantine-color-primary-invert`, `--mantine-color-gray`), so a loader's text color and a border do nothing; Medium to Markdown's 404 page does the same with `--mantine-primary-color-hover`; and Chemdah's `#74c0fc` badge text can't be read in the light theme. The drift was mostly Mantine's grays or the theme's own colors copied as hex (Kill the Clipboard's `#f8f9fa`, `#495057` and `#e9ecef`, Wuhu's `#66c0f4`, Latelier's `#7c6af7`).

Data in `offplumb-rounds/unseen21`: `measure-cand.mjs` and `pick.cjs` for the draw, `measure-ui.mjs` for the nine added, `tally.cjs` for the score.

#### Size errors, by how often the project uses the step

Unseen21's size errors were right 7 times in 78, so every judged size error the build still calls an error was tagged again before anything was changed: 314 in 72 projects, from unseen9 and unseen14 to unseen21. Each was tagged with its property, what it's on (a scrollbar, a raw element, a component), where the token it matched is declared, and how often the project uses that very step (`gap="md"`, `var(--mantine-spacing-md)`, `theme.spacing.md`) against how often it writes the same value by hand.

| Size errors | Right | Up to unseen18 | Unseen19 to 21 |
| --- | --- | --- | --- |
| All | 121 of 314 | 81 of 115 | 40 of 199 |
| The project declares the token itself | 50 of 93 | 29 of 38 | 21 of 55 |
| Only a package declares it | 71 of 221 | 52 of 77 | 19 of 144 |
| and the project uses the step less often than it writes the value | 5 of 62 | 5 of 7 | 0 of 55 |
| and it uses the step at least as often | 66 of 159 | 47 of 70 | 19 of 89 |
| A scrollbar's thumb | 0 of 5 | | 0 of 5 |
| A radius of half the thing's size or more | 0 of 8 | 0 of 1 | 0 of 7 |
| In code, in a file that imports nothing from Mantine | 5 of 32 | 3 of 11 | 2 of 21 |

The biggest split is the rounds themselves, and no tag explains it. Up to unseen18, size errors were right 81 times in 115; in the three rounds since, 40 in 199, and every row of the table splits the same way. The readers' prompt hasn't changed since unseen17. The later projects have fewer stars (a median of 6, against 40), but stars don't follow it either: the four later projects with 100 or more were right 0 times in 27. The early side is thin, only the 20 projects whose installs were put back for the line-height re-count, so some of the gap may be which projects those were.

What did split, on both sides:

- **Where the token is declared.** A size that equals a token the project declares itself, in its theme or as a token of its own, was right about half the time: Torbox's and Joye's themes set their own spacing and radius, and EASI and Puraxyz keep tokens under names of their own. One that equals only Mantine's defaults was right a third of the time.
- **How often the project uses the step.** Among those, where the project uses the matched step less often than it writes the value by hand, errors were right 5 times in 62, in 30 projects: Latelier (8), Puraxyz's matches to Mantine's font sizes (7), Wikisim (4), Cursor Canvas, GameNode. In 21 projects the step is never used at all (1 of 32). All five right ones are from before unseen17: three in AusSpeedruns, which uses the `md` spacing step 70 times and writes 1rem 99 times, and one each in Truevote and DashCam.
- **A raw element or a component, in code.** A size on a raw element (`<div style={{ … }}>`) was right 19 times in 82, against 46 in 99 on a component, and it holds with the step-use group taken out: 18 of 59 against 45 of 83.
- **Small shapes.** Scrollbar thumbs (0 of 5) and radii that only make a circle or a pill (0 of 8). A radius on a thing 16px or less was right 1 time in 12, and that one is a button the tag misread, taking the 12px icon inside it for its size.

What didn't: the property (radius 38 of 95, font size 26 of 87, spacing 57 of 128), a stylesheet or code (56 of 132, 65 of 182), and how much of the whole scale is written by hand (90% or more, 31 of 113; less, 68 of 150).

Nothing was changed. Making the step-use group and the two shapes warnings would take 72 of these errors, 6 of them right, and leave 115 right of 242 (48%). It wouldn't fix the later rounds: unseen19 to 21 would go from 40 of 199 to 39 of 135, and unseen21 from 7 of 78 to 6 of 42. The counts of each step's uses are a search of the sources, not the build's, which counts tokens by scale and not by step; and the cut was found on these same findings, so like a re-count it isn't evidence until a fresh round. Data in `offplumb-rounds/sizekinds`: `measure.cjs`, `tokens.mjs` and `uses.cjs` write the tags to `rows.json`, and `tally.cjs`, `tally2.cjs` and `cuts.cjs` count them.

#### A size on a step the project hardly uses

Three kinds of size error from that measurement are warnings now ([61a162d](https://github.com/lelandcrangel/offplumb/commit/61a162d)), each with a note saying why:

- **A step the project hardly uses.** Where only a package declares the token a size equals, and the project's files use that step less often than they write its value in, the size is a warning and gives both counts. A use is a `var()` that reads the token, the step given to a component (`gap="md"`, `radius="sm"`, `fz="sm"`, or `size="sm"` on a component that is text), or the step read off the theme object (`theme.spacing.md`). It covers spacing, radius and font size. A token the project declares itself stays an error, used or not.
- **A scrollbar.** Any size in a `::-webkit-scrollbar` rule, whose parts are the browser's.
- **A circle or a pill.** A radius of half the width or height beside it, or more, in the same rule or the same `style={{ … }}`.

The build counts what's written by token, so 16px and 1rem count together as `md`'s value. The measurement counted each spelling apart.

Counted again on all 103 installed configs of rounds 12 and 17 to 24 ([RUNS.md](RUNS.md#re-counts)), it took 500 errors of 2,050 and changed nothing else: 473 for the step, 19 circles and pills, and 8 in scrollbars. Latelier lost 132, AusSpeedruns 110, Puraxyz 72, Flow 32, Flock 30 and Quanta 19, and unseen21's 33 projects went from 317 errors to 130. The old side was the report each project already had, from the last re-count or from unseen21, since the rules hadn't changed between.

Of the 314 judged size errors it took 73, in 33 projects, and 6 were right. Size errors go from 121 right of 314 (39%) to 115 of 241 (48%), those of unseen19 to 21 from 40 of 199 to 40 of 136, and unseen21's errors from 20 of 97 to 20 of 63.

All six right ones are from before unseen17, and four are AusSpeedruns's, where the rule is wrong. That project uses Mantine's `md` spacing 67 times and writes its value 106 times, and readers judged 9 of its 10 size errors drift; four of those are warnings now. The other two are a keycap's 4px radius in DashCam, which never uses `--mantine-radius-sm`, and a 4px radius in Truevote. Counting by token took five judged errors the measurement hadn't, one of them AusSpeedruns's.

The key stays at 92% of 37: one finding in it is a warning now, the 1rem radius on Bootstrap's range track, which is 0.5rem tall. The kit stays at 54 of 68. Like every re-count, this isn't evidence until a fresh round agrees. Data in `offplumb-rounds/sizefix`: `run.sh`, `join.cjs` and `judged.json`.

#### A fresh round for the step-use rule: unseen22

The change was tested on Mantine apps no round had used, from the candidates unseen19 cloned and left. This time 24 were drawn by seed alone, with nothing measured first. In those the change took 19 errors of 135, in 7 projects, so before anything was judged more were added: every unused candidate where a count from the sources alone said the step rule could take eight sizes or more. That was ten, and one had no Mantine code, so nine. The two groups are counted apart below. Of the 33, 31 had findings. The rules were at [61a162d](https://github.com/lelandcrangel/offplumb/commit/61a162d), against [65c3e00](https://github.com/lelandcrangel/offplumb/commit/65c3e00) for the old side. Four in-session readers judged 268 findings blind, with 21 errors only the old build had drawn in among them. Their instructions, not the hook, kept them from the reports and configs.

| | Right |
| --- | --- |
| Errors | 37 of 73 (51%) |
| in the 24 drawn | 28 of 49 |
| in the 9 added | 9 of 24 |
| Sizes | 26 of 44 |
| Colors | 10 of 20 |
| Unknown tokens | 1 of 9 |
| Warnings | 12 of 174 |
| Errors only the old build had | 4 of 21 |

The change held, at a higher cost than the re-count showed. Across the 33 it took 54 errors of 263, 19 in the drawn and 35 in the added, and changed nothing else. All 54 were for the step: none of these projects has a size in a scrollbar's rule or a radius that makes a circle, so those two parts weren't tested. Of the 21 drawn, readers judged 4 right, where the re-count had 6 of 73. With them the sample's errors would have been 41 right of 94 and its sizes 30 of 65. The size errors the rule kept were right 26 times of 44.

Five more of the taken sizes were in the sample as warnings, so 26 were judged, and 7 were right:

| | Right |
| --- | --- |
| Radius | 5 of 11 |
| Spacing | 2 of 9 |
| Font size | 0 of 6 |
| The project never uses the step | 3 of 13 |
| Uses it under half as often as it writes the value | 1 of 5 |
| Half as often or more | 3 of 8 |

What it lost is mostly radius. Hashcoin uses the `md` radius step 8 times and writes 8px 12 times, and both its readers called the 8px corners on a toast and a section box drift; Civ7 Mods Hub never uses the `sm` or `md` step and writes each value twice, on a mod's icon and an info box. The rule was right about font sizes (Koliko's three headings, Todobig's badge) and about most spacing, where the miss is a 0.75rem padding in React Query Builder's Mantine adapter, beside `gap="sm"`. All seven were read by hand: each is a plain value equal to a Mantine step, in the interface of an app built on Mantine. Whether that is drift when the project hardly uses the step is the judgment readers split on.

Readers agree less on these than on anything else. A second reader, also blind, judged the 12 projects where errors were taken, 122 findings. The two agreed on right or wrong for 111, but for only 18 of the 26 taken. Each called 7 right, and only 3 were the same: Hashcoin's two 8px corners and React Query Builder's padding. On the scored errors they read twice the two agreed on 27 of 30. So about a quarter of what the rule takes is right by either reader, and which quarter isn't settled.

Errors were right more often than in any of the last five rounds (21% to 47%), though which projects a round draws decides much of that: Simple Start alone holds 62 of the 209 errors left, all wrong. The 36 wrong errors, by the readers' tags:

- **Set at run time** (11). Simple Start gives Mantine a color named `background`, but through a variable (`colors: selectedTheme.colors`), so the tokens Mantine makes from it, `--mantine-color-background-0` to `-9`, aren't found. All 62 of its errors are that one family, and the 8 sampled are every wrong unknown token in the round. React Query Builder redefines its gray tokens under a dark-scheme attribute in another stylesheet (3).
- **Outside the system** (10) and **a one-off value** (4). Sizes that equal a token where the project writes that kind by hand: Mantine Dashboard's layout padding, which steps through values mostly off the scale (3), STL Sherpa's inline numbers (2), DB Warden's (2). Obsidian Chess Studio's error screen renders before `MantineProvider`, and two colors are in React Query Builder's Bootstrap demo.
- **A different job** or **a coincidental match** (6). A 4px corner on a color swatch, 32px under a sticky header.
- The rest: a dark text color on a pill that stays light, a border on a box that is white in both schemes, a site with one theme, a margin on an `<option>`, and a theme that sets `spacing-sm` to another value than the one matched.

The first four readers differed again: 17 right of 23 errors, 3 of 22, 16 of 20 and 1 of 8. The reader with 3 of 22 had Simple Start and React Query Builder, 15 errors with none right, which is the projects more than the reader.

The bugs: Civ7 Mods Hub reads `--mantine-color-text-1`, which nothing declares, so a hover color does nothing; ExChem's header sets a border's color and no style, so no border draws; and two light borders stay light in the dark scheme (Obsidian Chess Studio's games table, and a feed header in Fae's app). The drift was Mantine's grays and blues copied as hex (Fae's `#f8f9fa` and `#e9ecef`, Hashcoin's `#A5D8FF` and `#339AF0`, IT ISQS Community's `#f1f3f5`) and spacing written by hand where the project has the step: Obsidian Chess Studio (11 of 13 errors right), Koliko, whose own `--ds-space-*` tokens hold the same values (4 of 5), IT ISQS Community (4 of 4) and Saidia (2 of 2).

Data in `offplumb-rounds/unseen22`: `pick.cjs` for the draw, `measure-cand.mjs` for the nine added, `tally.cjs` for the score, `taken.cjs` for the taken sizes and the second reading.

#### A theme picked as the page runs

Simple Start's 62 errors in unseen22 came from one line: `colors: selectedTheme.colors`, where `selectedTheme` is a ternary between the user's saved theme and a table of built-in ones read by the theme's name. The theme reader didn't read anything worked out by an operator, so the theme had no colors and every `--mantine-color-background-N` was a token that isn't there.

A choice between values is read as either of them now ([3c9493d](https://github.com/lelandcrangel/offplumb/commit/3c9493d)): a ternary, `a || b`, `a ?? b`, and a table read by a key that isn't known, as in `themes[name]`. What every side agrees on keeps its value. Where the sides differ, or one can't be read, the names are declared and their values aren't known, which is how the reader already treated `generateColors()`. Any other operator is still not read.

Simple Start also needed its import followed. `@/theme/themeColors` is an alias from `.wxt/tsconfig.json`, which the project's `tsconfig.json` extends and WXT writes when the project is installed; the rounds install without scripts, so the file wasn't there. The reader now follows a tsconfig's `extends` and `references`, and where no config gives an alias it tries `@/x` and `~/x` as `src/x` and then `x` in the nearest package.

Measured from sources alone on all 341 project folders the rounds hold, a few of them twice (259 with a theme in a script), what the reader declares differs in five projects, and in each it only gains names. Three pick a theme as the page runs: Simple Start, Shoppy (`createTheme(SITE_CONFIG_MAP[site].mantine)`) and Volseg (`theme={themes[currentThemeType]}`). Two import their theme through an alias the reader couldn't follow: Codebloom and Envim, whose `tsconfig.json` only refers to others.

Counted again on all 136 installed configs of rounds 12 and 17 to 25 ([RUNS.md](RUNS.md#re-counts)), errors went from 1,759 to 1,697 and nothing changed outside Simple Start: its 62 unknown-token errors and one warning are gone, and 39 size warnings are left. In the other four projects no finding read the names gained. Nine of the 63 were in unseen22's sample, all judged false, so that round's errors go from 37 right of 73 to 37 of 65, and its unknown tokens from 1 of 9 to 1 of 1. The other 71 unknown-token errors in those configs are untouched; they are misspelled or invented names (`--mantine-colors-gray-1`, `--mantine-color-primary-6`), not names a theme adds.

The key stays at 92% of 37 and the kit at 54 of 68. Like every re-count, this isn't evidence until a fresh round agrees, and the pattern is rare enough (three projects among some 250 with a theme) that a plain draw may not bring it up. Data in `offplumb-rounds/themepick`: `names.mjs` for the sources, `run.sh` and `join.cjs` for the reports.

## What it misses

The rules added after that were made from what readers had found by hand, and tested on lists they hadn't been made from. Both lists below were sealed until the rules were left alone.

| Problems found by hand | Reported, at first | Reported, after the list was opened |
| --- | --- | --- |
| 12 in 30 app files | 0 | 6 |
| 94 in 56 files of ten projects | 11 | 35 |
| 55 in 56 files of eleven projects, sealed | 1 | 17 |
| 34 in 39 files of JupyterLab, Trilium, FreeTube and CyberChef, sealed | 1, or 6 with `--strict` | 4, or 9 with `--strict` |

On that last set 6 of 12 errors and 7 of 22 warnings were right. Four of the six wrong errors were colors that a stronger selector replaces, so a color that another selector sets too isn't an error any more.

So it doesn't find most of what a careful reader does. About half of those lists is text or an icon on a background that comes from some other element, a hover close to what's around it, or low contrast in every theme. Rules can't see the first without the page, and the last is another tool's job. What the rules do find from these lists is mostly one pattern at a time, and a new project brings new ones.
