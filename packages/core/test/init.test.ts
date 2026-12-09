import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { check, detect } from '../src/index.js';

/** A project on disk, from paths and their text. */
function project(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'offplumb-init-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

const INFIMA = ':root { --ifm-color-primary: #2e8555; --ifm-spacing-horizontal: 1rem } html[data-theme="dark"] { --ifm-color-primary: #25c2a0 }';

describe('init', () => {
  it('reads a Docusaurus site, with the stylesheets its config names', () => {
    const root = project({
      'website/docusaurus.config.mjs': "export default { presets: [['classic', { theme: { customCss: [path.resolve('src/css/theme.css'), path.resolve('static/css/extra.css'), '@fontsource/inter'] } }]] };",
      'website/node_modules/infima/dist/css/default/default.css': INFIMA,
      'website/src/css/theme.css': ":root { --brand: #10910e } :root[data-theme='dark'] { --brand: #52ee51 }",
      'website/src/pages/index.module.css': '.hero { --hero-pad: 2rem; padding: var(--hero-pad) }',
      'website/static/css/extra.css': '.card { color: #fff }',
    });
    const [site] = detect(root);
    expect(site!.system).toBe('Docusaurus');
    expect(site!.dir).toBe(join(root, 'website'));
    expect(site!.config).toEqual({
      css: ['node_modules/infima/dist/css/default/default.css', 'src/css/theme.css'],
      themes: [
        { name: 'light', selector: [':root', "[data-theme='light']"] },
        { name: 'dark', selector: ["[data-theme='dark']", ":root[data-theme='dark']"] },
      ],
      // A stylesheet the site loads from outside `src` is checked too.
      styles: ['src', 'static/css/extra.css'],
    });
  });

  it("reads a VitePress site's own way of writing its dark theme", () => {
    const root = project({
      'docs/.vitepress/config/index.ts': 'export default {}',
      'docs/.vitepress/theme/styles/vars.css': ':root { --c-brand: #3eaf7c } html.dark:root { --c-brand: #2c8 } html.dark .DocSearch { --docsearch-text: #eee }',
      'node_modules/vitepress/dist/client/theme-default/styles/vars.css': ':root { --vp-c-bg: #fff } .dark { --vp-c-bg: #1b1b1f }',
    });
    const [site] = detect(root);
    expect(site!.system).toBe('VitePress');
    expect(site!.config!.css).toEqual(['../node_modules/vitepress/dist/client/theme-default/styles/vars.css', '.vitepress/theme/styles/vars.css']);
    expect(site!.config!.themes).toEqual([
      { name: 'light', selector: ':root' },
      { name: 'dark', selector: ['.dark', 'html.dark:root'] },
    ]);
  });

  it("lists a VitePress theme's stylesheets in the order it imports them, since the later one wins", () => {
    const root = project({
      '.vitepress/config.ts': 'export default {}',
      '.vitepress/theme/index.ts': "import './fonts.css';\nexport * from './base';\nimport './custom.css';",
      '.vitepress/theme/base.ts': "import './styles/vars.css';\nexport default {};",
      '.vitepress/theme/custom.css': ':root { --vp-c-brand-1: #64cb29 }',
      '.vitepress/theme/styles/vars.css': ':root { --vp-c-brand-1: #5672cd }',
      'node_modules/vitepress/dist/client/theme-default/styles/vars.css': ':root { --vp-c-bg: #fff } .dark { --vp-c-bg: #1b1b1f }',
    });
    expect(detect(root)[0]!.config!.css).toEqual([
      'node_modules/vitepress/dist/client/theme-default/styles/vars.css',
      '.vitepress/theme/styles/vars.css',
      '.vitepress/theme/custom.css',
    ]);
  });

  it("reads the variables of a theme package a VitePress site uses in place of the default theme", () => {
    const files = {
      '.vitepress/config.ts': 'export default {}',
      '.vitepress/theme/index.ts': "import './styles/index.css';\nimport { h } from 'vue';\nimport { VPTheme } from '@vue/theme';\nexport default VPTheme;",
      '.vitepress/theme/styles/index.css': ':root { --brand-gradient: #42d392 }',
      'node_modules/@vue/theme/package.json': '{ "name": "@vue/theme", "exports": { ".": "./src/index.ts" } }',
      'node_modules/@vue/theme/src/index.ts': "export * from './vitepress';",
      'node_modules/@vue/theme/src/vitepress/index.ts': "import './styles/index.css';\nexport const VPTheme = {};",
      'node_modules/@vue/theme/src/vitepress/styles/index.css': "@import '../../core/variables.css';",
      'node_modules/@vue/theme/src/core/variables.css': ':root { --vt-c-bg: #fff } .dark { --vt-c-bg: #1a1a1a }',
      'node_modules/vitepress/dist/client/theme-default/styles/vars.css': ':root { --vp-c-bg: #fff } .dark { --vp-c-bg: #1b1b1f }',
    };
    expect(detect(project(files))[0]!.config!.css).toEqual(['node_modules/@vue/theme/src/vitepress/styles/index.css', '.vitepress/theme/styles/index.css']);
    // A site that extends the default theme keeps its variables, whatever else it imports.
    const extending = project({ ...files, '.vitepress/theme/index.ts': "import DefaultTheme from 'vitepress/theme';\nimport { VPTheme } from '@vue/theme';\nexport default DefaultTheme;" });
    expect(detect(extending)[0]!.config!.css).toEqual(['node_modules/vitepress/dist/client/theme-default/styles/vars.css', '.vitepress/theme/styles/index.css']);
  });

  it("takes a Starlight site's own rules for dark, and one theme where a Docusaurus site turns the switch off", () => {
    const starlight = project({
      'astro.config.mjs': "import starlight from '@astrojs/starlight'; export default { integrations: [starlight({ customCss: ['./src/custom.css'] })] };",
      'node_modules/@astrojs/starlight/dist/style/props.css': ":root { --sl-color-text: #ddd } :root[data-theme='light'] { --sl-color-text: #222 }",
      'src/custom.css': ':root[data-theme=dark] { --sl-color-header-bg: #2b3239 }',
    });
    expect(detect(starlight)[0]!.config!.themes[0]).toEqual({ name: 'dark', selector: [':root', ':root[data-theme=dark]'] });
    const docusaurus = project({
      'docusaurus.config.js': "module.exports = { themeConfig: { colorMode: { defaultMode: 'light', disableSwitch: true } } }",
      'node_modules/infima/dist/css/default/default.css': INFIMA,
      'src/css/custom.css': ':root { --brand: #45ba4b }',
    });
    expect(detect(docusaurus)[0]!.config!.themes).toEqual([{ name: 'light', selector: [':root', "[data-theme='light']"] }]);
  });

  it("doesn't take a page's own variant of a theme for the theme", () => {
    const root = project({
      'astro.config.mjs': "import starlight from '@astrojs/starlight'; export default { integrations: [starlight({ customCss: ['./src/custom.css'] })] };",
      'node_modules/@astrojs/starlight/dist/style/props.css': ":root { --sl-color-text: #ddd } :root[data-theme='light'] { --sl-color-text: #222 }",
      'src/custom.css': ":root { --sl-font: Inter } :root[data-has-hero][data-theme='light'] { --hero-bg: #fafafa }",
    });
    const [site] = detect(root);
    expect(site!.system).toBe('Starlight');
    expect(site!.config!.themes).toEqual([
      { name: 'dark', selector: ':root' },
      { name: 'light', selector: "[data-theme='light']" },
    ]);
  });

  it("writes one config for a project's Mantine apps, with the theme it sets in code", () => {
    const root = project({
      'packages/app/package.json': JSON.stringify({ dependencies: { '@mantine/core': '^8.3.0' } }),
      'packages/app/src/main.tsx': 'import { createTheme } from "@mantine/core";\nconst theme = createTheme({ fontSizes: { xs: "0.6875rem" }, colors: { brand: generateColors("#fa9549") } });',
      'packages/app/src/main.test.tsx': 'const theme = createTheme({ fontSizes: { xs: "1rem" } });',
      // A mock's and a test helper's, as UP-admin and OpenTAKServer UI keep them (fourteenth unseen round).
      'packages/app/__mocks__/MockContexts.tsx': 'const theme = createTheme({ fontSizes: { xs: "1rem" } });',
      'packages/app/test-utils/render.tsx': 'const theme = createTheme({ fontSizes: { xs: "1rem" } });',
      'packages/app/src/App.module.css': '.a { padding: 16px }',
      'packages/ui/package.json': JSON.stringify({ peerDependencies: { '@mantine/core': '^8.3.0' } }),
      'packages/ui/src/Card.module.css': '.b { color: var(--mantine-color-text) }',
      'packages/server/package.json': JSON.stringify({ dependencies: { express: '^5' } }),
      'node_modules/@mantine/core/styles/default-css-variables.css':
        ":root { --mantine-spacing-md: 16px; --mantine-color-text: #000 } :root[data-mantine-color-scheme='dark'] { --mantine-color-text: #c9c9c9 }",
    });
    const [found] = detect(root);
    expect(found!.system).toBe('Mantine');
    expect(found!.config!.styles).toEqual(['packages/app/src', 'packages/ui/src']);
    expect(found!.config!.css).toEqual(['node_modules/@mantine/core/styles/default-css-variables.css', 'packages/app/src/main.tsx']);
    expect(found!.notes).toEqual([
      'packages/app/src/main.tsx sets --mantine-color-brand-0, --mantine-color-brand-1, --mantine-color-brand-2 and 7 more as the page runs, so the check knows those names and not their values.',
      "Nothing here sets Mantine's color scheme to dark or lets anyone switch to it, so only the light theme is checked.",
    ]);
  });

  it('checks the workspace package that uses Mantine, not the whole workspace, and none where no code does', () => {
    const mantine = { 'node_modules/@mantine/core/styles/default-css-variables.css': ':root { --mantine-spacing-md: 16px }' };
    // Every package's dependencies at the root, as Job Hunting keeps them, with a browser extension built on antd beside the app.
    const workspace = project({
      ...mantine,
      'package.json': JSON.stringify({ dependencies: { '@mantine/core': '^8.3.0', antd: '^5' } }),
      'pnpm-workspace.yaml': 'packages:\n  - apps/*',
      'apps/server-ui/package.json': '{}',
      'apps/server-ui/src/main.tsx': "import { Button } from '@mantine/core';",
      'apps/extension/package.json': '{}',
      'apps/extension/src/popup.tsx': "import { Button } from 'antd';",
      'apps/extension/src/app.css': '.a { padding: 16px }',
    });
    expect(detect(workspace)[0]!.config!.styles).toEqual(['apps/server-ui/src']);
    // A dependency that comes with something else, as Kakehashi's comes with BlockNote's editor.
    const unused = project({
      ...mantine,
      'package.json': JSON.stringify({ dependencies: { '@mantine/core': '^8.3.0', '@blocknote/mantine': '^0.30' } }),
      'src/editor.tsx': "import { BlockNoteView } from '@blocknote/mantine';",
    });
    const [found] = detect(unused);
    expect(found!.config).toBeUndefined();
    expect(found!.notes).toEqual(["@mantine/core is a dependency, but no code imports it, so there's no Mantine app to check."]);
  });

  // OwlRecruit, from the seventeenth unseen round, never leaves Mantine's light scheme.
  it('checks a Mantine app only in light when nothing turns it dark, and in both when anything can', () => {
    const base = {
      'package.json': JSON.stringify({ dependencies: { '@mantine/core': '^8.3.0' } }),
      'node_modules/@mantine/core/styles/default-css-variables.css':
        ":root { --mantine-spacing-md: 16px } :root[data-mantine-color-scheme='dark'] { --mantine-color-text: #c9c9c9 }",
      'src/App.module.css': '.a { padding: 16px }',
    };
    const themes = (files: Record<string, string>) => detect(project({ ...base, ...files }))[0]!.config!.themes.map(({ name }) => name);
    const light = project({ ...base, 'src/main.tsx': "import { MantineProvider } from '@mantine/core';\nexport const App = () => <MantineProvider defaultColorScheme=\"light\" />;" });
    const [found] = detect(light);
    expect(found!.config!.themes.map(({ name }) => name)).toEqual(['light']);
    expect(found!.notes).toContain("Nothing here sets Mantine's color scheme to dark or lets anyone switch to it, so only the light theme is checked.");
    const provider = "import { MantineProvider, ColorSchemeScript } from '@mantine/core';\n";
    expect(themes({ 'src/main.tsx': `${provider}export const App = () => <MantineProvider defaultColorScheme="auto" />;` })).toEqual(['light', 'dark']);
    expect(themes({ 'src/main.tsx': `${provider}export const App = () => <ColorSchemeScript defaultColorScheme={scheme} />;` })).toEqual(['light', 'dark']);
    expect(themes({ 'src/main.tsx': provider, 'src/Toggle.tsx': "import { useMantineColorScheme } from '@mantine/core';" })).toEqual(['light', 'dark']);
    expect(themes({ 'src/main.tsx': provider, 'src/App.module.css': '.a { padding: 16px; @mixin dark { color: white } }' })).toEqual(['light', 'dark']);
  });

  it("reads Mantine 7.1's stylesheet where it was kept then, and says Mantine 5 has none", () => {
    const seven = project({
      'package.json': JSON.stringify({ dependencies: { '@mantine/core': '7.1.0' } }),
      'src/App.module.css': '.a { padding: 16px }',
      'src/main.tsx': "import '@mantine/core/styles.css';",
      'node_modules/@mantine/core/package.json': JSON.stringify({ version: '7.1.0' }),
      'node_modules/@mantine/core/esm/index.css': ":root { --mantine-spacing-md: 16px } [data-mantine-color-scheme='dark'] { --mantine-color-text: #c9c9c9 }",
    });
    expect(detect(seven)[0]!.config!.css).toEqual(['node_modules/@mantine/core/esm/index.css']);
    const five = project({
      'package.json': JSON.stringify({ dependencies: { '@mantine/core': '5.10.5' } }),
      'src/App.tsx': 'export const App = () => null;',
      'node_modules/@mantine/core/package.json': JSON.stringify({ version: '5.10.5' }),
    });
    const [found] = detect(five);
    expect(found!.config).toBeUndefined();
    expect(found!.notes[0]).toContain('@mantine/core 5 keeps its theme in JavaScript');
  });

  it('finds Infima where pnpm keeps it, inside the theme that depends on it', () => {
    const root = project({
      'docusaurus.config.js': 'module.exports = {}',
      'src/css/custom.css': ':root { --brand: #45ba4b }',
      'node_modules/.pnpm/preset@3/node_modules/@docusaurus/preset-classic/package.json': '{}',
      'node_modules/.pnpm/theme@3/node_modules/@docusaurus/theme-classic/package.json': '{}',
      'node_modules/.pnpm/infima@0.2/node_modules/infima/dist/css/default/default.css': INFIMA,
    });
    const store = join(root, 'node_modules/.pnpm');
    mkdirSync(join(root, 'node_modules/@docusaurus'));
    symlinkSync(join(store, 'preset@3/node_modules/@docusaurus/preset-classic'), join(root, 'node_modules/@docusaurus/preset-classic'));
    symlinkSync(join(store, 'theme@3/node_modules/@docusaurus/theme-classic'), join(store, 'preset@3/node_modules/@docusaurus/theme-classic'));
    symlinkSync(join(store, 'infima@0.2/node_modules/infima'), join(store, 'theme@3/node_modules/infima'));
    const [site] = detect(root);
    expect(site!.config!.css).toEqual(['node_modules/.pnpm/infima@0.2/node_modules/infima/dist/css/default/default.css', 'src/css/custom.css']);
  });

  it("says what to install when the system's package isn't there", () => {
    const root = project({ 'docusaurus.config.js': 'module.exports = {}', 'src/css/custom.css': ':root { --x: 1px }' });
    const [site] = detect(root);
    expect(site!.config).toBeUndefined();
    expect(site!.notes[0]).toContain("infima isn't installed");
  });

  it('writes one config for sites that share their styles', () => {
    const root = project({
      'node_modules/infima/dist/css/default/default.css': INFIMA,
      'src/css/custom.css': ':root { --brand: #45ba4b }',
      'nodejs/docusaurus.config.ts': "export default { customCss: require.resolve('./src/css/custom.css') }",
      'python/docusaurus.config.ts': "export default { customCss: require.resolve('./src/css/custom.css') }",
    });
    const found = detect(root);
    expect(found).toHaveLength(1);
    expect(found[0]!.config!.styles).toEqual(['../src']);
    expect(found[0]!.notes).toEqual(['python is another site with the same styles, so this config is for it too.']);
  });

  it('writes a config that check can use', () => {
    const root = project({
      'docusaurus.config.js': "module.exports = { customCss: ['./src/css/custom.css'] }",
      'node_modules/infima/dist/css/default/default.css': INFIMA,
      'src/css/custom.css': ':root { --brand: #10910e }',
      'src/pages/index.module.css': '.a { color: #2e8555; padding: var(--ifm-spacing-horizontl) }',
    });
    const [site] = detect(root);
    const { findings } = check({ ...site!.config!, root, css: site!.config!.css!.map((file) => join(root, file)), styles: site!.config!.styles!.map((file) => join(root, file)) });
    expect(findings.map(({ severity, rule, value }) => `${severity} ${rule} ${value}`)).toEqual([
      'error raw-color #2e8555',
      'error unknown-token var(--ifm-spacing-horizontl)',
    ]);
  });

  it('finds nothing in a project on none of them', () => {
    expect(detect(project({ 'package.json': '{}', 'src/a.css': '.a { color: red }' }))).toEqual([]);
  });
});
