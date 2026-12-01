Configs for design systems that aren't PitchforkUI, to see how Offplumb does on tokens it wasn't written around. They expect these under a `systems` folder next to this repository, where `npm run accuracy:fetch` puts them, each at a fixed version ([accuracy](../../accuracy)):

| Folder | What it is |
| --- | --- |
| `primer-react` | [primer/react](https://github.com/primer/react) |
| `primer-primitives` | the unpacked `@primer/primitives` package |
| `webawesome` | [shoelace-style/webawesome](https://github.com/shoelace-style/webawesome) |
| `radix-themes` | [radix-ui/themes](https://github.com/radix-ui/themes) |
| `radix-themes-built` | the unpacked `@radix-ui/themes` package |
| `salt-ds` | [jpmorganchase/salt-ds](https://github.com/jpmorganchase/salt-ds) |
| `mantine` | [mantinedev/mantine](https://github.com/mantinedev/mantine) |
| `spectrum-css`, `spectrum-tokens-built` | [adobe/spectrum-css](https://github.com/adobe/spectrum-css), and the unpacked `@spectrum-css/tokens` package |
| `polaris`, `polaris-tokens-built` | [Shopify/polaris](https://github.com/Shopify/polaris), and the unpacked `@shopify/polaris-tokens` package |
| `vaadin` | [vaadin/web-components](https://github.com/vaadin/web-components), for Lumo and Aura |
| `rhds`, `rhds-tokens-built` | [RedHat-UX/red-hat-design-system](https://github.com/RedHat-UX/red-hat-design-system), and the unpacked `@rhds/tokens` package |
| `ui5`, `sap-theming-built` | [UI5/webcomponents](https://github.com/UI5/webcomponents), and the unpacked `@sap-theming/theming-base-content` package |
| `starlight` | [withastro/starlight](https://github.com/withastro/starlight) |
| `vitepress` | [vuejs/vitepress](https://github.com/vuejs/vitepress) |
| `bootstrap-built`, `bulma-built`, `pico-built`, `tabler-built`, `vant-built`, `element-plus-built`, `carbon-built`, `ionic-built` | the unpacked `bootstrap`, `bulma`, `@picocss/pico`, `@tabler/core`, `vant`, `element-plus`, `@carbon/styles` and `@ionic/core` packages. Most are written in SCSS or Less, which Offplumb doesn't read, so these check the CSS they ship, and what's written in there may be a variable in the source |
| `shoelace` | [shoelace-style/shoelace](https://github.com/shoelace-style/shoelace) |
| `docusaurus`, `infima-built` | [facebook/docusaurus](https://github.com/facebook/docusaurus), and the unpacked `infima` package |
| `shadcn` | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) |
| `daisyui`, `daisyui-built` | [saadeghi/daisyui](https://github.com/saadeghi/daisyui), and the unpacked `daisyui` package |

Nothing needs installing or building.
