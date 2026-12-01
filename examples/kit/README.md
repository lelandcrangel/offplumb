# The kit

Ten common components on one small design system: badge, tag, button, text field and checkbox, and the alert, card, modal, tabs and menu that are made from them. Each is there twice.

- `on-system/` keeps to the tokens in `tokens.css`. Offplumb has nothing to say about it.
- `strayed/` doesn't. It has 68 strays, and 36 decoys that look like one and are fine. `strays.json` lists them all.

To see what Offplumb says, from a clone of the repository:

```bash
npm ci && npm run build
node packages/cli/dist/index.js check --config examples/kit/strayed.config.json
npm run kit:score -- button      # what it caught and missed, for one component
npm run kit:score -- --list      # for all of them
```

Open `index.html` to look at them. `?strayed` shows the other version and `?dark` the other theme.

## How it was made

The components on the system came first. Then an AI agent that had seen them, and not Offplumb, its rules or this repository, was asked to stray from the system in every way real people do, and to write down each one. Five components, drawn at random beforehand, were sealed: the rules were changed only for the other five, and the sealed ones opened once.

| | Caught at first | After the open half | After both |
| --- | --- | --- | --- |
| Open: button, card, checkbox, menu, tag | 18 of 34 | 30 of 34 | 30 of 34 |
| Sealed: alert, badge, modal, tabs, text field | 20 of 34 | **20 of 34** | 24 of 34 |
| False alarms | 0 | 0 | 0 |

So the fairest number is 20 of 34, about six in ten: what was learned from the open half caught nothing more in the sealed one. Nothing is sealed now, and a better score from here says the kit was learned. (One finding wasn't on the list at first. It's what a stray beside it leads to, and is listed with it as `also`.)

Most of what's still missed isn't a value that's written down: `!important`, a focus ring taken away, a `filter`, a typeface, math on a token, a color worked out from a token, or a token that's close to the right one.

It's practice code by one hand, and cleaner than a real app. The decoys show it's quiet about what one careful reader thought was fine, and not how much it says about everything else in a real project.
