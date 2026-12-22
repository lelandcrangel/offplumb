// Mantine themes written in JavaScript, read for the custom properties Mantine sets from them when the page runs.
// The cases are from the Mantine apps of the eighth unseen round: VisaWhen, Trophy Hunt, Eagle, Ruffle, Chicory.
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { check } from '../src/index.js';
import { mantineDeclarations } from '../src/mantine.js';

function project(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'offplumb-'));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), text);
  }
  return root;
}

/** Reads from disk, as the check does, so imports are followed with the platform's own paths. */
const read = (path: string) => {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return undefined;
  }
};

/** What a file's themes set, as `scheme name value`, with the line that sets it. */
function sets(files: Record<string, string>, file = 'src/theme.tsx') {
  const root = project(files);
  const text = files[file]!;
  return mantineDeclarations(join(root, file), text, read).map(
    ({ scheme, name, value, at }) => `${text.slice(0, at).split('\n').length} ${scheme} ${name} ${value ?? '?'}`,
  );
}

describe("a Mantine theme's", () => {
  it('colors, as ten shades and their variants, each shade on its own line', () => {
    const found = sets({
      'src/theme.tsx': [
        'const ink: MantineColorsTuple = [',
        '  "#eef1f6", "#d9dfea", "#b3bfd4", "#8c9dbd", "#677da6",',
        '  "#4a6190", "#354c7a", "#263a63", "#1c2c4f", "#16233f",',
        '];',
        'const theme = createTheme({ colors: { ink }, primaryShade: { light: 7, dark: 3 } })',
      ].join('\n'),
    });
    expect(found).toContain('2 all --mantine-color-ink-0 #eef1f6');
    expect(found).toContain('3 all --mantine-color-ink-9 #16233f');
    expect(found).toContain('1 light --mantine-color-ink-filled var(--mantine-color-ink-7)');
    expect(found).toContain('1 dark --mantine-color-ink-filled var(--mantine-color-ink-3)');
    // Worked out from a shade in a way that changed between Mantine 7 and 9.
    expect(found).toContain('1 light --mantine-color-ink-light ?');
    // A shade of its own changes Mantine's colors too.
    expect(found).toContain('5 light --mantine-color-blue-filled var(--mantine-color-blue-7)');
  });

  it('colors imported from another of its files, placed where the theme names them', () => {
    const found = sets({
      'src/colors.ts': 'export const extendedColors: MantineThemeOverride["colors"] = {\n  "accented": colorsTuple("#6a9e93"),\n};',
      'src/theme.tsx': 'import { extendedColors } from "./colors";\n\nexport const theme = createTheme({\n  colors: extendedColors,\n  primaryColor: "accented",\n});',
    });
    expect(found).toContain('4 all --mantine-color-accented-3 #6a9e93');
    expect(found).toContain('5 all --mantine-primary-color-6 var(--mantine-color-accented-6)');
    expect(found).toContain('5 light --mantine-color-anchor var(--mantine-color-accented-6)');
  });

  it('colors from an alias in tsconfig.json', () => {
    const found = sets(
      {
        'tsconfig.json': '{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }',
        'src/theme.ts': 'export const theme = createTheme({ colors: { "ruffle-orange": colorsTuple("#ffad33") } });',
        'src/app/layout.tsx': 'import { theme } from "@/theme";\n<MantineProvider theme={theme}>',
      },
      'src/app/layout.tsx',
    );
    expect(found).toContain('2 all --mantine-color-ruffle-orange-4 #ffad33');
  });

  it('colors from an alias in a config the tsconfig extends or refers to, and from @/ with no config at all', () => {
    const files = {
      'package.json': '{}',
      'src/theme.ts': 'export const theme = createTheme({ colors: { "ruffle-orange": colorsTuple("#ffad33") } });',
      'src/app/layout.tsx': 'import { theme } from "@/theme";\n<MantineProvider theme={theme}>',
    };
    const paths = '{ "compilerOptions": { "paths": { "@/*": ["../src/*"] } } }';
    for (const configs of [
      { 'tsconfig.json': '{ "extends": "./.wxt/tsconfig.json" }', '.wxt/tsconfig.json': paths },
      { 'tsconfig.json': '{ "files": [], "references": [{ "path": "./config/tsconfig.app.json" }] }', 'config/tsconfig.app.json': paths },
      // The config that would say is written when the project is installed, and isn't there.
      { 'tsconfig.json': '{ "extends": "./.wxt/tsconfig.json" }' },
      {},
    ]) {
      expect(sets({ ...files, ...configs }, 'src/app/layout.tsx'), Object.keys(configs).join(' ')).toContain('2 all --mantine-color-ruffle-orange-4 #ffad33');
    }
    // A package named `@/…` can't exist, but one named `@acme/theme` can, and isn't looked for under src.
    expect(sets({ ...files, 'src/app/layout.tsx': 'import { theme } from "@acme/theme";\n<MantineProvider theme={theme}>' }, 'src/app/layout.tsx')).toEqual([]);
  });

  it("colors worked out when the page runs, by name alone", () => {
    expect(sets({ 'src/theme.tsx': "createTheme({ colors: { brand: generateColors('#fa9549') } })" })).toContain(
      '1 all --mantine-color-brand-0 ?',
    );
  });

  // Simple Start (unseen22) picks its theme from the user's setting as the page runs.
  it('colors from a theme picked as the page runs, by name where the choices differ', () => {
    const themes =
      'export const themes = {\n  light: { colors: { background: ["#fff", "#f3f3f3", "#e9ecef", "#dee2e6", "#ced4da", "#adb5bd", "#868e96", "#495057", "#333", "#111"], brand: colorsTuple("#fa9549") } },\n' +
      '  dark: { colors: { background: ["#181818", "#2f2f2f", "#464646", "#5d5d5d", "#747474", "#8c8c8c", "#a3a3a3", "#bababa", "#d1d1d1", "#e8e8e8"], brand: colorsTuple("#fa9549") } },\n};';
    const found = sets({
      'src/themes.ts': themes,
      'src/theme.tsx':
        'import { themes } from "./themes";\nexport const App = () => {\n  const { name, custom } = useTheme();\n  const saved = custom.find((one) => one.name === name);\n' +
        '  const picked =\n    name.includes("saved") && saved !== undefined\n      ? saved\n      : isBuiltIn(name)\n        ? themes[name]\n        : themes.light;\n' +
        '  const theme = createTheme({\n    colors: picked.colors,\n    primaryColor: saved !== undefined ? "custom" : "blue",\n  });\n  return <MantineProvider theme={theme} />;\n};',
    });
    // Placed where the table of themes is named, on line 9 or 10.
    const has = (name: string) => found.some((line) => new RegExp(`^(?:9|10) ${name.replace(/[?()]/g, '\\$&')}$`).test(line));
    expect(has('all --mantine-color-background-0 ?')).toBe(true);
    expect(has('all --mantine-color-background-9 ?')).toBe(true);
    expect(has('light --mantine-color-background-filled var(--mantine-color-background-6)')).toBe(true);
    // What every choice that can be read agrees on is still not known here: one choice is the user's own theme.
    expect(has('all --mantine-color-brand-4 ?')).toBe(true);
    // A string that may be one of two isn't known, so nothing is said about the primary color.
    expect(found.some((line) => line.includes('--mantine-primary-color-'))).toBe(false);
  });

  it('colors from either side of ||, ?? or a ternary, and a table read by a key that is not known', () => {
    const tables = 'const day = { ink: colorsTuple("#111") };\nconst night = { ink: colorsTuple("#eee"), glow: colorsTuple("#0ff") };\nconst all = { day, night };\n';
    for (const colors of ['dark ? night : day', 'props.colors || day', 'stored?.colors ?? night', 'all[mode]', 'ready && dark ? night : day']) {
      const found = sets({ 'src/theme.tsx': `${tables}createTheme({ colors: ${colors}, fontFamily: "Inter" })` });
      // Each on the line of the table it is from.
      expect(found.some((line) => / all --mantine-color-ink-0 \?$/.test(line)), colors).toBe(true);
      expect(found, colors).toContain('4 all --mantine-font-family Inter');
      if (colors !== 'props.colors || day') expect(found, colors).toContain('2 all --mantine-color-glow-0 ?');
    }
  });

  it('a value every choice agrees on, kept', () => {
    const found = sets({
      'src/theme.tsx': 'const day = { ink: colorsTuple("#111"), paper: colorsTuple("#fff") };\nconst night = { ink: colorsTuple("#111"), paper: colorsTuple("#000") };\ncreateTheme({ colors: dark ? night : day })',
    });
    expect(found.some((line) => / all --mantine-color-ink-3 #111$/.test(line))).toBe(true);
    expect(found.some((line) => / all --mantine-color-paper-3 \?$/.test(line))).toBe(true);
  });

  it('nothing from other operators: a sum, a comparison or && is not a choice between values', () => {
    const tables = 'const day = { ink: colorsTuple("#111") };\n';
    for (const colors of ['dark && day', 'merge(day) + 1', 'day === night', 'dark ? pick(day) : build()']) {
      const found = sets({ 'src/theme.tsx': `${tables}createTheme({ colors: ${colors}, fontFamily: "Inter" })` });
      expect(found.some((line) => line.includes('--mantine-color-ink')), colors).toBe(false);
      expect(found, colors).toContain('2 all --mantine-font-family Inter');
    }
  });

  it('virtual colors, a shade of one color in each scheme', () => {
    const found = sets({
      'src/theme.tsx':
        "createTheme({ colors: { sun: colorsTuple('#ffd43b'), moon: colorsTuple('#4c6ef5'), sky: virtualColor({ name: 'sky', light: 'sun', dark: 'moon' }) } })",
    });
    expect(found).toContain('1 light --mantine-color-sky-2 #ffd43b');
    expect(found).toContain('1 dark --mantine-color-sky-2 #4c6ef5');
  });

  it('sizes, through rem() as Mantine converts them', () => {
    const found = sets({
      'src/theme.tsx': 'const theme = mergeMantineTheme(DEFAULT_THEME, {\n  spacing: { xxs: rem(5), xl: "2rem" },\n  fontSizes: { xs: "0.8125rem" },\n  lineHeights: { md: "1.55" },\n  defaultRadius: "sm",\n});',
    });
    expect(found).toEqual([
      '2 all --mantine-spacing-xxs calc(0.3125rem * var(--mantine-scale))',
      '2 all --mantine-spacing-xl 2rem',
      '3 all --mantine-font-size-xs 0.8125rem',
      '4 all --mantine-line-height-md 1.55',
      '4 all --mantine-line-height 1.55',
      '5 all --mantine-radius-default var(--mantine-radius-sm)',
    ]);
  });

  it('heading sizes, fonts and the black text is written in', () => {
    const found = sets({
      'src/theme.tsx': 'createTheme({ black: "#16233f", fontFamily: \'"Nunito", sans-serif;\', headings: { fontWeight: "800", sizes: { h3: { fontSize: "1.3125rem", lineHeight: "1.2" } } } })',
    });
    expect(found).toEqual([
      '1 all --mantine-color-black #16233f',
      '1 all --mantine-font-family "Nunito", sans-serif',
      '1 light --mantine-color-text #16233f',
      '1 all --mantine-heading-font-weight 800',
      '1 all --mantine-h3-font-size 1.3125rem',
      '1 all --mantine-h3-line-height 1.2',
    ]);
  });

  it('CSS variables resolver, given to the provider or by its type', () => {
    const found = sets({
      'src/theme.tsx': [
        'const theme = createTheme({ colors: { ink: colorsTuple("#263a63") } });',
        'const resolver = (theme: MantineTheme) => ({',
        '  variables: {},',
        "  light: { '--mantine-color-dimmed': theme.colors.ink[6], '--mantine-color-body': '#eee' },",
        "  dark: { '--mantine-color-body': '#1c1c1c' },",
        '});',
        'const other: CSSVariablesResolver = () => ({ variables: { "--app-gap": "12px" }, light: {}, dark: {} })',
        '<MantineProvider theme={theme} cssVariablesResolver={resolver}>',
      ].join('\n'),
    }).filter((line) => !/-ink-|primary/.test(line));
    expect(found).toEqual([
      '1 light --mantine-color-dimmed #263a63',
      "4 light --mantine-color-body #eee",
      "5 dark --mantine-color-body #1c1c1c",
      '7 all --app-gap 12px',
    ]);
  });

  it('theme, written into the provider', () => {
    expect(sets({ 'src/theme.tsx': '<MantineProvider\n  theme={{ breakpoints: { xs: "30em" } }}\n>' })).toEqual(['2 all --mantine-breakpoint-xs 30em']);
  });

  it("theme, from a package of the project's own, as its bundle writes it", () => {
    // As Surrealist's comes from @surrealdb/ui: Mantine's functions under short names, declared in a list, exported
    // at the end, and found through the package's `exports`.
    const found = sets(
      {
        'node_modules/@acme/ui/package.json': JSON.stringify({ exports: { '.': { types: './dist/ui.d.ts', import: './dist/ui.js' } } }),
        'node_modules/@acme/ui/dist/ui.js': [
          'import{createTheme as cd,rem as tO}from"@mantine/core";',
          "const a = 'Geist', qW = cd({ fontFamily: a, radius: { sm: tO(8) }, colors: { obsidian: ['#0', '#1', '#2', '#3', '#4', '#5', '#6', '#7', '#8', '#9'] } });",
          'export{qW as MANTINE_THEME};',
        ].join('\n'),
        'src/theme.ts': 'import { MANTINE_THEME } from "@acme/ui";\n\nexport const theme = mergeThemeOverrides(MANTINE_THEME, { primaryColor: "obsidian" });',
      },
      'src/theme.ts',
    );
    expect(found).toContain('3 all --mantine-radius-sm calc(0.5rem * var(--mantine-scale))');
    expect(found).toContain('3 all --mantine-font-family Geist');
    expect(found).toContain('3 all --mantine-color-obsidian-9 #9');
    expect(found).toContain('3 all --mantine-primary-color-6 var(--mantine-color-obsidian-6)');
  });

  it('theme, from a table of tokens marked as const, with no semicolon after it', () => {
    // As TapCanvas writes it: the table, `as const`, then the next statement on the next line.
    const found = sets({
      'src/theme.tsx': [
        "export const tokens = { radius: { panel: '10px' } } as const",
        "const family = ['Inter', 'sans-serif'].join(', ')",
        'export function build(scheme) {',
        '  return createTheme({ fontFamily: family, radius: { sm: tokens.radius.panel } })',
        '}',
      ].join('\n'),
    });
    // Each on the line its value is written on, as values from the same file are.
    expect(found).toContain('1 all --mantine-radius-sm 10px');
    expect(found).toContain('2 all --mantine-font-family Inter, sans-serif');
  });

  it('colors, made from a table with Object.fromEntries', () => {
    // As GDC's portal writes them: each entry of a table of named shades made into a palette.
    const found = sets({
      'src/theme.tsx': [
        "const table = { base: { lightest: '#f1f1f1', max: '#1b1b1b' } }",
        'createTheme({ colors: {',
        '  white: Array(10).fill("#ffffff"),',
        '  ...Object.fromEntries(Object.entries(table).map(([key, values]) => [key, Object.values(values)])),',
        '} })',
      ].join('\n'),
    });
    expect(found).toContain('3 all --mantine-color-white-9 #ffffff');
    expect(found).toContain('1 all --mantine-color-base-0 #f1f1f1');
    expect(found).toContain('1 all --mantine-color-base-1 #1b1b1b');
  });

  it('theme, from createTheme imported under another name and built in a function', () => {
    // As itskai.me writes it, from the fourteenth unseen round.
    const found = sets({
      'src/theme.tsx': [
        'import {',
        '  createTheme as createMantineTheme,',
        '  type MantineThemeOverride,',
        '} from "@mantine/core";',
        'const ROSE: MantineColorsTuple = ["#fff1f2", "#ffe4e6", "#fecdd3", "#fda4af", "#fb7185", "#f43f5e", "#e11d48", "#be123c", "#9f1239", "#881337"];',
        'const createTheme = (rect): MantineThemeOverride => {',
        '  return createMantineTheme({ colors: { primary: ROSE }, primaryColor: "primary" });',
        '};',
      ].join('\n'),
    });
    expect(found).toContain('5 all --mantine-color-primary-0 #fff1f2');
    expect(found.some((line) => line.includes('--mantine-color-primary-filled'))).toBe(true);
  });

  it('sizes, from a file that hands on another\'s names with export *', () => {
    // As MedBrains' design system writes them: `export * from "./tokens.js"`, where the file is tokens.ts.
    const found = sets({
      'src/theme/tokens.ts': 'export const space = {\n  xs: "10px",\n  xl: "24px",\n};',
      'src/theme/primitives.ts': 'export * from "./other.js";\nexport * from "./tokens.js";',
      'src/theme/other.ts': 'export const zIndex = { modal: 200 };',
      'src/theme.tsx': 'import { space } from "./theme/primitives";\nexport const theme = createTheme({ spacing: { xs: rem(space.xs), xl: rem(space.xl) } });',
    });
    expect(found).toContain('2 all --mantine-spacing-xl calc(1.5rem * var(--mantine-scale))');
  });

  it("theme, and nothing else in the file: a component's styles aren't the theme's", () => {
    expect(sets({ 'src/theme.tsx': 'createTheme({ components: { Alert: Alert.extend({ vars: () => ({ root: { "--alert-bg": "red" } }) }) } })' })).toEqual([]);
  });
});

describe('the check, with a Mantine theme listed under css', () => {
  const MANTINE =
    ":root { --mantine-scale: 1; --mantine-font-size-xs: calc(0.75rem * var(--mantine-scale)); --mantine-font-size-sm: calc(0.875rem * var(--mantine-scale)); --mantine-color-blue-0: #e7f5ff; --mantine-color-white: #fff; --mantine-color-black: #000; }" +
    " :root[data-mantine-color-scheme='light'] { --mantine-color-text: #000; --mantine-color-body: #fff; }" +
    " :root[data-mantine-color-scheme='dark'] { --mantine-color-text: #c9c9c9; --mantine-color-body: #242424; }";
  const findings = (theme: string, css: string) => {
    const root = project({ 'mantine.css': MANTINE, 'src/theme.tsx': theme, 'src/a.module.css': css });
    const { findings } = check(
      {
        css: [join(root, 'mantine.css'), join(root, 'src/theme.tsx')],
        styles: [join(root, 'src')],
        root,
        themes: [
          { name: 'light', selector: [':root', "[data-mantine-color-scheme='light']"] },
          { name: 'dark', selector: ["[data-mantine-color-scheme='dark']"] },
        ],
      },
      { strict: true },
    );
    return findings.map(({ rule, severity, property, value }) => `${severity} ${rule} ${value ?? property}`);
  };

  it('knows the colors it adds', () => {
    const theme = 'createTheme({ colors: { ink: colorsTuple("#263a63"), brand: generateColors("#fa9549") } })';
    expect(findings(theme, '.a { color: var(--mantine-color-ink-2) } .b { color: var(--mantine-color-brand-6) }').filter((one) => one.includes('unknown-token'))).toEqual([]);
    expect(findings('createTheme({})', '.a { color: var(--mantine-color-ink-2) }')).toEqual(['error unknown-token var(--mantine-color-ink-2)']);
  });

  it("compares sizes with the theme's, not Mantine's", () => {
    // VisaWhen's theme makes the smallest size 13px, so 12px isn't the token's value.
    expect(findings('createTheme({})', '.a { font-size: 12px }')).toEqual(['error off-scale 12px']);
    expect(findings('createTheme({ fontSizes: { xs: "0.8125rem" } })', '.a { font-size: 12px }')).toEqual(['warning off-scale 12px']);
    expect(findings('createTheme({ fontSizes: { xs: "0.8125rem" } })', '.a { font-size: 13px }')).toEqual(['error off-scale 13px']);
  });
});
