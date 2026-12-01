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
