# Looking at real pages

A prototype. The rules read code, and [about half of what they miss](../../accuracy/README.md#what-it-misses) is a color on a background that comes from some other element. This loads the page in headless Chrome, in each theme, and compares what's drawn.

```bash
node experiments/pages/check.mjs http://localhost:3000 --out shots
node experiments/pages/test.mjs   # on a page with known mistakes
```

It says what can be read in one theme and not in another: text, placeholders, icons and the edges of fields, at rest and hovered, a hover that does something in one theme only, and a surface that's hardly there on a light page and stays that light on a dark one. Each has the contrast in every theme, the rule its color comes from, and with `--out` a picture of it in each theme.

It tells the background from a picture of the page with its text hidden, so layers, shadow roots, opacity and positioning are whatever Chrome made of them. Text over a picture or a gradient is left out.

Themes are the browser's color scheme. Where the page wants more, `--themes` takes a file:

```json
[
  { "name": "light", "scheme": "light", "html": { "attributes": { "data-theme": "light" } } },
  { "name": "dark", "scheme": "dark", "storage": { "color-scheme": "dark" } }
]
```

`storage` is better than `html` where the page's scripts follow the theme too: an attribute alone can leave code samples and widgets in the other theme, which then looks like a mistake.

## How right it is

Built on 29 pages of documentation sites, and then left alone and run on 30 pages it had not seen (one didn't load anything to compare, and three weren't themed by it). It had 13 findings. A separate reader looked at the pictures of each:

| | |
| --- | --- |
| A maintainer would fix it | 8 |
| True, but slight | 2 |
| Not from what the page does: a theme only half on | 1 |
| Can't be told from the pictures | 1 |
| Wrong: an emoji has colors of its own (fixed since) | 1 |

The 8 have 5 causes between them. What can't be seen in the first theme is mostly a brand's color on white, and was right for 2 of 20, so it's left out without `--all`.

The same reader looked at fourteen of the pages first, and listed nine things at high or medium confidence. Two of them were among the findings. The others were logos in pictures, an icon faint in both themes, a link just over the line, and three lost only in the light theme. It also missed one that was found.

Then an app that's kept in good shape, on sample data: its six pages in light and dark in eleven palettes, and 56 menus, dialogs and sections opened first in one of them. It had one cause to report, a tag that stays a light pill in dark, which was right and is in 13 places at once on those pages. It was a kind the check didn't look for until then: a person saw it in the pictures first, and the check was taught it there, so this says it makes few false alarms and not how much it finds. One false alarm, about rows scrolled out of sight, was fixed. Empty checkboxes, faint in both themes, aren't its business.

## What it can't do

It sees one page as it opens. Menus, dialogs, errors and whatever's behind a click or a sign-in aren't there unless something opens them first: from a script, `checkPage`'s `act` is given the open page to click on. Focus and pressed states, pictures, tints behind text and the edges of buttons aren't compared.
