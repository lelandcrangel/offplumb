// Builds the site into dist: the page, the rules it runs, PitchforkUI's parts of it, and their licenses.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { buildDocs } from './docs/build.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const out = join(here, 'dist');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

/** The rules import Node's file tools. In the page, files come from memory. */
const inBrowser = {
  name: 'in-browser',
  setup(setup) {
    setup.onResolve({ filter: /^node:(fs|path)$/ }, () => ({ path: join(here, 'src/node-shims.mjs') }));
    // The page's script wants PitchforkUI's stylesheets as text, to give the previews and the rules.
    setup.onResolve({ filter: /^@pitchfork-ui\/tokens\/.*\.css$/ }, ({ path }) => ({
      path: join(root, 'node_modules', path),
    }));
    setup.onLoad({ filter: /\.css$/ }, ({ path }) => ({ contents: readFileSync(path, 'utf8'), loader: 'text' }));
  },
};

const shared = {
  absWorkingDir: root,
  bundle: true,
  minify: true,
  metafile: true,
  charset: 'utf8',
  legalComments: 'none',
  target: ['es2022', 'safari17', 'firefox121', 'chrome120'],
  logLevel: 'warning',
};

const results = await Promise.all([
  build({
    ...shared,
    entryPoints: ['site/src/main.ts', 'site/src/boot.ts', 'site/src/docs.ts'],
    outdir: out,
    format: 'esm',
    platform: 'browser',
    plugins: [inBrowser],
  }),
  build({
    ...shared,
    entryPoints: ['site/src/site.css', 'site/src/docs.css'],
    outdir: out,
    assetNames: 'fonts/[name]-[hash]',
    loader: { '.woff2': 'file' },
  }),
]);

cpSync(join(here, 'public'), out, { recursive: true });
cpSync(join(here, 'src/index.html'), join(out, 'index.html'));
const docs = buildDocs(out);
writeFileSync(
  join(out, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...docs]
    .map((path) => `  <url><loc>https://offplumb.com${path}</loc></url>`)
    .join('\n')}\n</urlset>\n`,
);

const packages = new Map();
for (const { metafile } of results) {
  for (const input of Object.keys(metafile.inputs)) {
    const match = input.match(/^(.*node_modules\/((?:@[^/]+\/)?[^/]+))\//);
    // "(disabled):" is esbuild's mark for a file the browser build leaves out.
    if (match && !input.startsWith('(disabled)')) packages.set(match[2], join(root, match[1]));
  }
}
// Built into PitchforkUI's elements, so they aren't inputs of their own.
for (const name of ['@stencil/core', '@fortawesome/free-regular-svg-icons']) {
  packages.set(name, join(root, 'node_modules', name));
}
const notices = [...packages]
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([name, directory]) => {
    const { version, license } = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8'));
    const file = existsSync(directory) && readdirSync(directory).find((entry) => /^licen[cs]e/i.test(entry));
    const text = file ? readFileSync(join(directory, file), 'utf8').trim() : `Licensed under ${license}.`;
    return `${name} ${version} (${license})\n\n${text}\n`;
  });
writeFileSync(
  join(out, 'licenses.txt'),
  `This page carries parts of these packages.\n\n${notices.join(`\n${'-'.repeat(72)}\n\n`)}`,
);
