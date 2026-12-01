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

`key/` has a label for each of 408 findings, drawn at random: up to five groups of errors and three of warnings for each rule in each system. Every label has its reason. A second reader labeled 80 of them without seeing these: the two agreed on whether a finding was right for 72 of the 78 both could judge, and on the exact label for 63 of 80. The second was the easier on Offplumb, with 30% of errors right against 24%. Four labels were settled by going back to the source, and five more of the same kind with them; the rest of the differences are between `drift` and `taste`.

| Label | Means |
| --- | --- |
| `bug` | Wrong today: it does nothing, can't be read, or is plainly wrong in one theme |
| `drift` | Works today, but it's a hand-written copy of a token that exists for exactly this, or a token of the wrong kind with the same value |
| `taste` | True, and a matter of opinion |
| `false` | The code is right as it is, or what the finding says isn't so |
| `unclear` | Can't be told from here, as in CSS built from SCSS. Not counted |

`score.mjs` works out how much of what is reported is right (`bug` or `drift`) and compares it with `scores.json`. It fails if something right is no longer found, or if something that isn't is reported again, or as an error when it was a warning. After a change for the better, record it with `npm run accuracy:score -- --update`.

## What the numbers don't say

- These are the design systems' own components. People who use a design system have less reason to write a color by hand, so the rules about component styles are probably right more often in an app. That hasn't been measured.
- Findings are drawn evenly from the systems, so one with hundreds of the same counts the same as one with five.
- A label is a judgment, made by reading the source. None has been confirmed by the people who maintain it.
- The key is made of what is reported, so it can't say what is missed.
- A rule can be tuned until it fits the key. Before believing an improvement, try it on systems that aren't in it.
