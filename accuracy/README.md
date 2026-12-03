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

In December 2026 the rules were changed against the key, and then checked three times on projects they had never seen. Each time they were left alone first, and a separate reader who didn't see what the rules thought judged the findings against the source.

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

Then the miss in Medplum. Every pale gray border or outline that readers judged, in all three rounds, on a page with a dark theme, was a bug: it stays near white when the page turns dark, so it shows as a bright line. So on 2026-12-03 a gray border, outline or column rule paler than about 70% luminance, opaque, that a page with a light and a dark theme uses, is an error, whether it's written in or a palette token. White and black aren't, and neither is a gray on its own surface that stays put. On the key, it made one new error, a taste one (a spinner's gray ring in Mantine's editor), so errors went from 90% right of 40 to 88% of 41. Counted again with the rules as they are now, the three rounds of apps come to 41 errors right of 50, where they were 51 of 135 as judged. That's a re-count of findings that shaped the rules, not new projects, so it needs a fresh round to believe.

The same reader then read 30 of the apps' style files for problems and found 12, none of which Offplumb had reported. Most are colors that only go wrong once their values are compared: a hover that turns pale in dark, a fallback in a `var()`, an `-rgb` twin that no longer matches. What it says is mostly right; what it doesn't say is a lot.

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
