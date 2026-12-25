# Changelog

Until 1.0, a minor version can add rules, so it can find things the one before didn't.

## 0.8.7 (2026-12-25)

Expect fewer errors than 0.8.6 on the same code: sizes that equal a token only by chance are warnings in more places, code that nothing renders is set aside, and a Mantine theme picked as the page runs is read. Nothing new is reported. To stay put, use `@v0.8.6`.

- **A stylesheet's size is a warning where the project sizes its components by number.** Where a project gives components a number (`gap={8}`, `mb={16}`) at least as often as a step of the scale (`p="md"`), a size in its stylesheets that equals a token is a warning, and says so. A project that uses no steps at all isn't counted, and sizes in code stay errors ([accuracy](accuracy/README.md#sizes-in-projects-that-size-their-components-by-number)). On a fresh round of twenty-four Mantine projects it took 1,271 errors, and readers judged 42 of the 46 drawn from them wrong ([accuracy](accuracy/README.md#a-fresh-round-for-the-number-sizing-fix-unseen19)).

- **A line height that equals only a package's token is a warning.** A line height goes with the text it sets, and 1.6 is anyone's, so one that matches a token from `node_modules` is likelier chance than drift. A line height the project's own system declares is still an error ([accuracy](accuracy/README.md#size-errors-in-code-and-line-heights)). On a fresh round, readers judged 17 of the 18 drawn from the errors it took wrong ([accuracy](accuracy/README.md#a-fresh-round-for-the-line-height-change-unseen20)).

- **Code nothing renders is set aside.** Where a React app's page is an HTML file that loads its code (Vite, Electron, Tauri) or Create React App's `src/index`, every import is followed from there, along with stories and any file a top-level config names. A finding in a file none of that reaches is a warning kept for `--strict`, and says to delete the file if it's left over. Where an import can't be followed, or a framework loads files by where they are (Next.js, Remix, file-based routers), the whole app counts as rendered ([accuracy](accuracy/README.md#code-nothing-renders)). On a fresh round it came up less than expected, taking one error and 52 warnings in 33 projects, and readers judged 29 of the 30 drawn from them wrong ([accuracy](accuracy/README.md#a-fresh-round-for-code-nothing-renders-unseen21)).

- **A name built for an `id` isn't taken for a class prefix.** `` id={`settings-${id}`} `` kept every `.settings-*` rule as used, so none was set aside as unused. A name built for an `id`, `key`, `htmlFor`, `name`, `href` or a `data-` or `aria-` attribute, or after `#`, doesn't count now ([accuracy](accuracy/README.md#code-nothing-renders)).

- **A size is a warning on a step the project hardly uses.** Where only a package declares the token a size equals, and the project uses that step (`var()`, `gap="md"`, `theme.spacing.md`) less often than it writes the value in, the size is a warning and gives both counts. It covers spacing, radius and font size; a token the project declares itself stays an error ([accuracy](accuracy/README.md#a-size-on-a-step-the-project-hardly-uses)). On a fresh round of 33 Mantine apps it took 54 errors, and readers judged 17 of the 21 drawn from them wrong. Most of the four it lost were radii ([accuracy](accuracy/README.md#a-fresh-round-for-the-step-use-rule-unseen22)).

- **A size in a scrollbar's rule, or a radius that makes a circle or a pill, is a warning.** A `::-webkit-scrollbar` rule's parts are the browser's, and a radius of half the width or height beside it rounds the whole end and isn't a step of the scale. Judged findings like these were right 0 times in 13 ([accuracy](accuracy/README.md#size-errors-by-how-often-the-project-uses-the-step)); no fresh round has brought them up yet.

- **A Mantine theme picked as the page runs is read.** A theme's colors given through a choice (a ternary, `a || b`, `a ?? b`, or a table read by a key that isn't known, as in `themes[name]`) weren't read at all, so every token Mantine makes from them was reported as unknown. A choice is read as either side now: what the sides agree on keeps its value, and where they differ the names are declared without values. An import alias is also followed through a tsconfig's `extends` and `references`, and `@/x` is tried under `src` where no config gives it. One app in the last round had 62 errors from this, all wrong; counted again on 136 projects, nothing else changed ([accuracy](accuracy/README.md#a-theme-picked-as-the-page-runs)).

## 0.8.6 (2026-12-09)

Expect fewer errors than 0.8.5 on the same code in a Next.js app router's routes that no layout loading the system wraps, in `app/global-error.tsx`, in stylesheets nothing imports in Vite projects, and in files that use none of the system's tokens, where a size that equals one is a warning now. `init` changed too, so a Mantine app nothing turns dark is checked in light only, but a config it already wrote stays as it is until `offplumb init --force`. To stay put, use `@v0.8.5`.

- **A Next.js route whose layouts never load the system is set aside.** In an app router, a layout wraps only the routes in its folder, so where `app/(admin)/layout.tsx` loads Mantine's stylesheet, the public routes beside it never get Mantine's tokens, and their sizes aren't drift from them. A file under `app/` is set aside, as a page that loads no stylesheet is, when it, every file in `app/` that imports it, and every layout and template from its folder up to `app/` load no stylesheet the config reads and none from the system's package. An import that can't be followed counts as loading the system ([accuracy](accuracy/README.md#what-unseen16-found-fixed)).

- **`declare module '*.css'` no longer counts as loading every stylesheet.** Vite's templates put it in `vite-env.d.ts` to give stylesheets a type, and it matched the check for stylesheets loaded by a pattern, so no stylesheet in such a project was ever set aside as unimported. A real pattern, such as `import.meta.glob('./*.css')`, still counts ([accuracy](accuracy/README.md#a-stylesheet-nothing-imports-in-a-typescript-project)).

- **A size that equals a token, in a file that uses none of the system's tokens, is a warning.** Where a file reads no token of the system's, gives no component a step of its scale (`p="md"`), and writes at least one size no token has, it sizes things its own way, and a value of its that a token shares is likelier chance than drift. Such a finding says so ([accuracy](accuracy/README.md#fixing-what-unseen17-found)). On a fresh round of twenty-four Mantine projects it took 368 errors, and readers judged 19 of the 22 drawn from them wrong ([accuracy](accuracy/README.md#a-fresh-round-for-the-unseen17-fixes-unseen18)).

- **Next.js's `app/global-error.tsx` is set aside when it loads none of the system's stylesheet.** It takes the root layout's place and renders its own `<html>`, so no layout's stylesheet reaches it ([accuracy](accuracy/README.md#fixing-what-unseen17-found)). On the fresh round, readers judged all 9 drawn from the errors it took wrong ([accuracy](accuracy/README.md#a-fresh-round-for-the-unseen17-fixes-unseen18)).

- **`init` checks a Mantine app in light only when nothing turns it dark.** Where no code sets `defaultColorScheme` or `forceColorScheme` to anything but `light`, nothing calls `useMantineColorScheme` or a color scheme manager, and no stylesheet styles `[data-mantine-color-scheme=dark]`, uses `light-dark()` or the `dark` mixin, the config has one theme and says why. A config already written stays as it is until `offplumb init --force` ([accuracy](accuracy/README.md#fixing-what-unseen17-found)). On the fresh round, readers judged all 8 drawn from the errors it took wrong ([accuracy](accuracy/README.md#a-fresh-round-for-the-unseen17-fixes-unseen18)).

## 0.8.5 (2026-12-07)

Expect fewer errors than 0.8.4 on the same code where a project sizes things by the pixel and never uses a scale's tokens (those are warnings now), and in email templates and pages that load no stylesheet (those are set aside). `init` changed too, but a config it already wrote stays as it is until `offplumb init --force`. To stay put, use `@v0.8.4`.

- **A stylesheet URL ending in `.css` no longer stops the check.** A link written as a template string, `` `https://…/github.min.css` ``, was read as the start of a `` css` `` template, and its parse error stopped the whole check. A template that won't parse as CSS is now left out of a file's tokens instead ([accuracy](accuracy/README.md#what-unseen15-found-fixed)).

- **A VitePress theme package is read.** A site whose theme doesn't extend VitePress's default theme and imports another package's, as Vue's docs import `@vue/theme`, gets that package's variables from `init`, not the default theme's. Vue's docs went from 70 errors to 3 ([accuracy](accuracy/README.md#what-unseen15-found-fixed)).

- **`init` keeps a Mantine config to the code that uses Mantine:** folders whose code imports from `@mantine/` or whose stylesheets use its variables. In a workspace with every dependency at its root, that's the packages that do, not the whole repository. A project that has `@mantine/core` only because another package brings it, like BlockNote's editor, gets no Mantine config, and `init` says why ([accuracy](accuracy/README.md#what-unseen15-found-fixed)).

- **A size is a warning where the project never uses its scale.** Where a project writes ten or more of a scale's values and none of its tokens, as an app that sizes everything by the pixel does, a value that happens to match a token is a warning, and says so. Across every round, errors like these were right 6 times in 24, against more than half of the rest. One token anywhere keeps them errors ([accuracy](accuracy/README.md#a-scale-the-project-never-uses)). On a fresh round of twenty-four projects it came up once, on four errors in pages that don't load the theme, and readers judged the ones drawn false. Errors in that round were right 45 times in 73, the best yet ([accuracy](accuracy/README.md#the-fresh-round-for-it-unseen11)).

- **A Mantine theme from a package of the project's own is read,** like a company's design system: `import { MANTINE_THEME } from '@acme/ui'` is followed to the file the package exports, as its bundle writes it. Names a package sets as the page runs are looked for from each app's own package.json, not only the one at the top, and a name a package puts together from a start and a key (`` `--kit-${key}` ``) counts. Rerun on the two rounds before, it changed findings in five projects. Every one readers had judged, ten in all, had been judged wrong, and none judged right changed ([accuracy](accuracy/README.md#a-theme-from-a-package-of-the-projects-own)). A theme a package builds in a function that checks and works out its values, as `@labstack/ui`'s `buildTheme()` does, still can't be read.

- **More of a Mantine theme is read:** a table of tokens marked `as const` with no semicolon after it, palettes made with `Object.fromEntries(Object.entries(table).map(…))` and `Array(10).fill(…)`, and a font list put together with `.join(', ')`. On a fresh round, a theme written that way was read by name alone, so its sizes were compared with Mantine's defaults. Read now, the app's errors are mostly sizes equal to a step of its own theme, which readers judged drift 15 times in 18 ([accuracy](accuracy/README.md#what-unseen12-found-fixed)).

- **An email template, or a page that loads no stylesheet, is set aside.** Mail clients don't read custom properties, and a page of its own, like an error page or a prototype, doesn't load the tokens, so no token can be used there. An email is told by its name or its folder's (`mail.html`, `emails/`), or by being built with an email library's components (`@react-email/components`, JSX Email, MJML's React bindings), and a page by being a whole document with no stylesheet and no custom property, or none but those it declares itself, like a splash screen with a `:root` of its own. Its findings are set aside as a rule that never applies is, and say why. Readers had judged every one drawn from such pages false ([accuracy](accuracy/README.md#what-unseen12-found-fixed)).

- **A custom property set to itself no longer stops the check.** Tailwind 4's `@theme { --color-text: var(--color-text) }` names a color whose value comes from elsewhere, and the contrast rule followed it into itself until the stack ran out, so the whole check failed with "Maximum call stack size exceeded" ([accuracy](accuracy/README.md#the-fresh-round-for-it-unseen13)). Such a value is one it can't tell now.

- **A Mantine theme made with `createTheme` under another name is read,** as in `import { createTheme as createMantineTheme }`, and so are names a theme imports from a file that hands them on with `export * from './tokens.js'`, where the file is `tokens.ts`. A theme written either way was read by name alone, so its colors were called unknown or its sizes compared with Mantine's defaults ([accuracy](accuracy/README.md#what-unseen14-found-fixed)).

- **`init` leaves out a theme handed to tests,** in `__mocks__`, `test-utils`, fixtures or a `.mock` file, as it already did for tests, examples and stories.

## 0.8.4 (2026-12-05)

Expect fewer findings than 0.8.3 on the same code where a stylesheet has rules left over from markup that changed: those are set aside, not failed. To stay put, use `@v0.8.3`.

- **A rule that can never apply is set aside,** as findings that are more often meant than not are: counted at the end of a full check, and listed on changed lines and with `--strict`, where it says the rule looks left over and that deleting it is the fix. That's a rule whose class nothing in the project's code names, or a stylesheet nothing imports or links. A class counts as named when the markup or code has it (a CSS module's by the key a file that imports it reads it with), when the code builds class names from its start (`badge-${tone}`), when an installed package has it or puts it together from its start (a router's current-link class, Docusaurus's `theme-doc-sidebar-item-category-level-${level}`), when it's a component library's own (`mantine-Button-root`), or when the build names modules' classes that way (`generateScopedName`). A test or a README's example doesn't count. Nothing is set aside in a package that's published, in a stylesheet none of whose classes turn up, or where the code can't be read. On sixteen apps from the last round, it set aside 24 of the findings readers had judged, none of them bugs. Readers had called 17 false, and the other 7 are in classes nothing uses ([accuracy](accuracy/README.md#rules-that-never-apply-a-re-count-of-the-same-sixteen)). On a fresh round of twenty-four projects it set aside only four findings, all warnings, and changed no errors ([accuracy](accuracy/README.md#the-fresh-round-for-it-unseen10)). Looking for a module's classes only in the files that import it, rather than in the whole project, then set aside 34 more on the two sets, each in a class its module's importers never read: mostly a class copied to a new module and left behind in the old one ([accuracy](accuracy/README.md#a-css-modules-classes-looked-for-where-its-imported)).

## 0.8.3 (2026-12-04)

- **`offplumb check --html report.html` writes the report as a page,** to open in a browser, as well as printing it. Problems come first and warnings are folded, grouped by cause as the text report groups them. Each shows its value in every theme as a swatch, the token to use, and every place as a link that opens VS Code, Cursor or Zed at the line. Search it, or narrow it to a rule or a file. Where something is meant, Not a problem asks why, and the page collects an `allow` entry for each, with its reason, to copy into the config: a token by its name, a style by its value, and by its file when it's in one. It's one file, with nothing to install, no server and no network.

- **A Mantine theme written in JavaScript is read.** The colors a theme adds, its spacing steps, and the font sizes, line heights and radii it changes are custom properties Mantine sets when the page runs, from `createTheme`, a theme on `MantineProvider`, or a `cssVariablesResolver`. They're read the way Mantine writes them, through `rem()`, `colorsTuple()`, `virtualColor()`, names from the file or the project's own modules, and `paths` aliases in tsconfig.json. `offplumb init` lists the files after Mantine's stylesheet, and says when part of a theme is worked out as the page runs, like generated colors, whose names are known and not their values. In the fresh round before it, 23 of the errors judged wrong were names a theme adds or sizes it changes; with the theme read, none are errors, and the 11 judged right are unchanged. On sixteen Mantine apps with themes of their own, none of which the rounds had seen, errors were right 102 times in 192; the build before had 81 right of 203 ([accuracy](accuracy/README.md#mantine-themes-read-on-sixteen-more)).

- **A pale gray border or outline on a page that turns dark is an error,** whether written in or from the palette. It stays a pale line on the dark page. Readers judged every one drawn from the first three rounds a bug, and one of two in the fresh round after ([accuracy](accuracy/README.md#082-and-the-pale-line-rule-on-ten-more)). White isn't, since a white border is usually meant to stand out.

From the rounds on projects it hadn't seen, a value that matched a token for some other job was wrong almost every time, so a match is an error only where the token is for that job ([accuracy](accuracy/README.md#value-matches-for-the-same-job-on-twenty-more)):

- **A z-index is a warning,** even where a token has it. A layer's token is named for its layer, and 100 is anyone's: matched to a dropdown's or a modal's, it was wrong 3 times in 3.
- **A scroll offset** (`scroll-margin`, `scroll-padding`) **is a warning,** even where a spacing token has it. It isn't the space between things.
- **A color that only a token for a thing of its own has,** such as a callout's, the footer's or a button's, **is a warning.** Tailwind's palette, written into a demo, is often Infima's callout colors by chance: copies of such tokens were right 0 times in 6, of a token for any use 4 times in 7.
- **A number another token multiplies by a length isn't a line height.** Infima's `--ifm-leading-desktop` is spacing. That leaves Infima one line height, so line heights aren't checked on a Docusaurus site.

On twenty projects none of the rounds had seen, errors were right 21 times in 25. The same projects under the rules before had 22 right of 30.

Of the names reported as declared nowhere that were warnings, readers judged 37 of 48 false, and most of those were set by a package:

- **A name a package sets isn't unknown.** The packages the project depends on, and theirs in turn, are read for custom properties they declare or set: DocSearch's `--docsearch-text-color` in its stylesheet, Mantine's `--table-vertical-spacing` and Radix's `--radix-toast-swipe-move-x` from their scripts, Starlight's `--depth` from a component's `define:vars`. A name a slip of the keys away from a token is still reported. A big install takes a few seconds to read the first time; what was found is kept in `node_modules/.cache/offplumb`.
- **`html:not(.dark)` is the light theme** where `.dark` is the dark one, as VitePress sites write it. A token set there was reported as set only in dark.
- **`offplumb init` finds Infima where pnpm keeps it,** inside Docusaurus's theme, instead of saying it isn't installed.
- **`offplumb init` reads Mantine 7.0 to 7.2,** which kept the stylesheet in `esm/index.css`, and says that Mantine 6 and before have no CSS tokens to read instead of saying it isn't installed.

On eighteen more projects none of the rounds had seen, errors were right 21 times in 37, and the rules before had the same, plus 4 more that were wrong. The wrong ones were mostly configs that `init` got wrong, so `init` was fixed (the round is in [accuracy](accuracy/README.md)):

- **A VitePress theme's stylesheets are listed in the order it imports them,** following its `index.ts` and the modules it re-exports, since the later one wins. Read in the wrong order, a site's own colors lost to the ones it replaces.
- **Starlight's dark theme takes the site's own `:root[data-theme=dark]` rules,** not only `:root`. A token set there for dark was reported as declared nowhere.
- **A Docusaurus site with the color switch turned off has one theme,** light unless `defaultMode` is dark. Colors that only the theme it never shows would lack were reported.
- **A theme other than the base keeps the page's value where the base theme's own rule overrides it.** Starlight sets its dark colors on `:root` and changes some in `:root[data-theme=dark]`; light got the dark-only value instead of the page's.

Then on twenty-three more projects none of the rounds had seen, errors were right 35 times in 73, the same as the rules before them except one more that was right. Names nothing declares were right 20 of 20; sizes on two apps with pixel scales of their own were mostly taste.

- **A size in a file that keeps a scale of its own is a warning,** where at least twice as many of the file's sizes are ones no token has as are on the scale. There, a 12px that equals a token is most likely chance, not a stray. On the last fresh round, 25 of 36 size errors were judged taste or false, most of them in two apps that size their widgets by the pixel; with this, 10 of those and 2 right ones become warnings. Over every round judged so far, size errors go from 50 of 78 right to 48 of 66. That's a re-count, so a fresh round has to bear it out.

On twenty-one projects none of the rounds had seen, ten of them Mantine apps, errors were right 16 times in 62, against 20 of 79 for the rules before. The 17 errors the change made warnings were 13 taste and 4 drift. Most of the wrong errors, 27 of 46, came from Mantine themes written in JavaScript, which add colors and spacing steps and change sizes when the page runs; the check doesn't read those yet.

Expect fewer errors than 0.8.2 on the same code, above all in Mantine apps and wherever a package sets names, except for a pale gray border or outline on a page that turns dark, which is now one. To stay put, use `@v0.8.2`.

## 0.8.2 (2026-12-03)

- **`offplumb init`** writes the config for a Docusaurus, VitePress or Starlight site, or for a project's Mantine apps. It reads the framework's config for the stylesheets and the theme selectors, and the tokens from the installed version. On ten of the apps it was tried on, it found what a config written by hand did, and left out an app that doesn't use the system.

From five more apps it hadn't seen ([accuracy](accuracy/README.md#081-on-five-more)):

- **White and black are warnings,** even where a token has them. The token is usually white or black by chance, like a search highlight's text: readers judged 1 of 17 of these worth fixing. White or black that goes wrong in a theme is still an error.
- **A font weight is a warning,** even where a token has it. There are few weights, and many projects write every one: 7 of 16 were worth fixing.

On those apps, that makes 15 of 20 errors right instead of 17 of 35. Expect fewer errors than 0.8.1 on the same code. To keep white, black and weights as errors, use `@v0.8.1`.

## 0.8.1 (2026-12-03)

Fewer false alarms, from ten apps it hadn't seen ([accuracy](accuracy/README.md#since-straying-became-the-question)).

- **A syntax highlighter's colors** (Prism, highlight.js, Shiki) are its own palette, so they aren't errors.
- **Text on a surface of its own,** such as white on a red pill, is pointed at a token that stays the same in every theme, not at the page's. Where none has its color, it's a warning.
- **A size beside one no token has,** as in `padding: 6px 12px`, is a warning: the two were likely chosen together.
- **`font-weight: bold`** is 700, so where a token is 700 it says to use it, rather than that bold isn't on the scale.
- **A color written by hand that no token has is a warning,** not an error: on ten apps it hadn't seen, readers judged 5 of 47 of them worth fixing. A copy of a token's color, or one that goes wrong in a theme, is still an error.

Expect fewer errors than 0.8.0 on the same code. To keep those colors as errors, use `@v0.8.0`.

## 0.8.0 (2026-12-02)

A kit to score against, and more of the places strays hide. Expect more warnings than 0.7.0 on the same code.

- **On npm:** `npm install -g offplumb`, or `npx offplumb check`. The MCP server is `npx -y offplumb mcp`.

- **The site's Try it has the kit's ten components,** strayed or on the system, and says how many of each one's planted strays it finds.
- **A kit:** [ten common components](examples/kit), on the system and strayed, with 68 strays listed by someone who hadn't seen the rules. Offplumb caught 38 of them at first and 54 now.
- **`wrong-role`:** a border's or text's color used as a background, or the other way around, where a token of the right kind has that color.
- **Strays where they hide:** in place of a name nothing has (`var(--a-gap, 8px)`), in a component's own size (`--a-padding: 22px`), in a token a component sets again, in `light-dark()`, in the limits of a fluid type size, in `max(10px, var(--space-2))`, as the browser's own colors (`Canvas`), in `-webkit-text-fill-color`, as `ease-out`, `bold`, a layer, or a pace no token has.
- **Fixed:** a curve written `.2` is the one written `0.2`.

## 0.7.0 (2026-12-01)

Offplumb is about straying from the system, so it reports every stray and not only what is visibly broken.

- **`raw-color` is an error for any color written by hand,** white and black too, whether or not a token has it and whatever theme it works in. Tints, gradients, a component's own variables, and colors a theme's own rule changes are warnings.
- **`off-scale` is an error where a token has that value,** such as `12px` beside `--space-3: 12px`. A size that no token has is a warning, with the nearest. A shadow written by hand is one too.
- **`primitive-color` is a warning where there's a token made for the job.**
- **`--strict`** now only adds charts, brands, classes named for a color, and palette colors with nothing to use instead.

On the design systems in [accuracy](accuracy), that's 782 errors where there were 377. A project on `@v0` will see more errors on the lines it changes. To stay where you were, use `@v0.6.0`.

## 0.6.0 (2026-12-01)

Fewer findings, and more of them right. It was tried on 408 labeled findings from 25 design systems and then, with the rules left alone, on apps built with them. [accuracy](accuracy) has the numbers.

- **An error is proven:** a missing token that's close to a name that's there, or has a prefix the whole system has; a color that can't be read in some theme, or is a copy of a token for the same use; a token of the wrong scale where the right one has the same value; an alias that leaves a light surface or dark text in a dark theme.
- **`off-scale` is a warning.** Two things can be one size without one being a copy of the other. Where most of a scale's values in a project are written in, that's one warning about the habit, and a scale the project never uses isn't checked.
- **A color that may be meant to stay the same** is reported on changed lines, and in a whole project only with `--strict`.
- **The command line says findings with one cause once.**
- **`theme-contrast`:** text that can be read on its background in one theme and not in another, wherever the two meet, and a state that looks like the thing itself in one theme.
- **`stale-twin`:** `--bg-rgb` that isn't `--bg` any more.
- **`invalid-color`:** a color the browser ignores.
- **Copies:** a color that's exactly a token's, whatever the token is called, and a `light-dark()` that writes a token out, are warnings. So is a gray whose token is used in the same file, or that other places change for a theme.
- **A token a theme forgot** while setting others like it, and one that only one theme sets, are reported.
- **Tokens kept in a script's `` css`…` ``** can be listed under `css`.
- **Not reported any more:** tints, white on a fill, inverted pairs, brands, charts and logos, colors that show on any page, values a theme sets again, negative nudges, sizes of a component's own, what a `stylelint-disable` comment covers, and tokens of packages in `node_modules` unless `include` names them.
- **A size a hair off a token** (`999px` for `9999px`) is a warning.
- **Themes** are found however their selector is quoted, with or without `:root`, `html` or `:where()`, nested, in an `@supports` or a nested `@layer`, and by the more specific of two rules.
- **A rem** is the size the page's `html` says, if it says.
- **Not in `@font-face`**, where `var()` means nothing, or in `__tests__`.
- **An alias that's partly set by a script** isn't called the same in every theme.
- **Color names** are colors, and `#000` isn't `#000001`.
- **Names** handed to a mixin, and those a script puts together, are known.
- **Fixed:** a color a theme's own rule sets is known to be handled when that rule starts with `:root` or `html`, or is in the token files.
- **Docs:** [offplumb.com/docs](https://offplumb.com/docs/), with a mistake and its fix for every rule, and a config for each way of keeping themes.

## 0.5.0 (2026-11-30)

- **One npm package:** `offplumb`, with everything it needs inside, so installing it installs nothing else. The MCP server is in it, as `offplumb mcp`.
- `offplumb --version`, and a config that isn't there says how to write one.
- **Fixed:** on Windows, `--diff` found nothing, and so did the MCP server's `check_changes`.

## 0.4.0 (2026-11-30)

Tried on eight more: Mantine, Spectrum, Polaris, Vaadin, Red Hat, UI5, Starlight and VitePress.

- **Themes:** can be the two sides of `light-dark()`, files of their own (`css` on a theme), or a media query (`media`).
- **Components that follow the theme by themselves,** with a mixin, a theme's selector or `prefers-color-scheme`, aren't told to.
- **`primitive-color`** is only about palette colors. A token named for a use, such as `--border-focus`, isn't one because its value is written out. `palette` in the config names any that don't look like it.
- **Text that stays put on a background that moves** is fine if it can be read on it in every theme. If it can't, the message says where and by how much.
- **Unknown tokens:** names set by Astro's `define:vars`, Svelte's `style:--x`, or a style written as text are found, and `reads` in the config looks through other code for more. A setting that's only handed on isn't reported unless it looks like one of the system's tokens.
- **Not drift:** every hue in a color wheel, a fade to or from black or white, a color worked out from another, a token set again for print, a token of another scale inside a `calc()`, and tokens named for one theme or for staying the same.
- `*.story.tsx` files are skipped.

And on twelve of the most used: Bootstrap, Bulma, Pico, Tabler, Vant, Element Plus, Carbon, Ionic, Shoelace, Docusaurus, shadcn/ui and daisyUI.

- **A brand or status color that shows on a light page and a dark one** is a warning when it's the same in every theme, not an error. Grays, and halves of a static pair, are still errors.
- **Palettes worked out from themselves,** from channels or with `color-mix()`, and what goes on top of them.
- **Pairs:** `--button-color` goes with `--button-background`.
- **Whole themes** are known by how many tokens a rule sets again, whatever its selector. `:root:not([data-theme])` is the page.
- **Black in a shadow** is a warning where no token has it.
- `.text-blue` is there to be blue, and `--dark: #000` beside `--light: #fff` is one for each theme.

## 0.3.0 (2026-11-30)

Tried on Primer, Web Awesome, Radix Themes and Salt, which are named and laid out differently. It found real mistakes in all four, and these in itself:

- **Themes:** a theme's `selector` can be a list. None of the four fits in one.
- **Scales:** tokens with a prefix (`--wa-space-s`) or in camel case (`--borderRadius-medium`) are found. Their scales weren't checked before, and nothing said so.
- **Palettes:** steps under another name (`--brand-50` for `--blue-50`), and colors made of channels, aren't reported as aliases that can't follow the theme.
- **Colors:** nothing is said about fully transparent ones, about `light-dark()`, about a token the dark theme sets to the same value, or about translucent black or white in a shadow or gradient.
- **Pairs:** `fill` goes with `on`, and camel case is understood.
- **Unknown tokens:** names a script finishes (`--avatar-${size}`), names a component documents with `@cssproperty`, and the fallback of a token that exists aren't reported.
- **Less repetition:** a token a theme sets again to the same value is one warning, with what it changes, instead of one for everything that uses it.
- **Stories:** files such as `Button.features.stories.module.css` are skipped too.
- A small `z-index` only orders a component's own parts, so it isn't a near miss.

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
