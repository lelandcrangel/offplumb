// Bundles the command with everything it needs, so installing it installs nothing else, and
// writes out the licenses of what the bundle carries. The MCP server is a file of its own,
// read only when it's asked for.
import { copyFileSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const out = join(here, 'dist');
const { version } = JSON.parse(readFileSync(join(here, 'package.json'), 'utf8'));
rmSync(out, { recursive: true, force: true });

const { metafile } = await build({
  absWorkingDir: root,
  entryPoints: ['packages/cli/src/index.ts'],
  outdir: out,
  bundle: true,
  splitting: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  charset: 'utf8',
  chunkNames: '[name]-[hash]',
  // jsonc-parser's main file loads its parts in a way a bundler can't follow; its module can be.
  mainFields: ['module', 'main'],
  // Some of what's bundled is CommonJS, and asks for Node's own modules with require.
  banner: { js: "import { createRequire as makeRequire } from 'node:module'; const require = makeRequire(import.meta.url);" },
  define: { OFFPLUMB_VERSION: JSON.stringify(version) },
  legalComments: 'none',
  metafile: true,
  logLevel: 'warning',
});

const packages = new Map();
for (const input of Object.keys(metafile.inputs)) {
  const match = input.match(/^(.*node_modules\/((?:@[^/]+\/)?[^/]+))\//);
  if (match && !match[2].startsWith('@offplumb/')) packages.set(match[2], join(root, match[1]));
}
const notices = [...packages].sort(([a], [b]) => a.localeCompare(b)).map(([name, directory]) => {
  const { version, license } = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8'));
  const file = existsSync(directory) && readdirSync(directory).find((entry) => /^licen[cs]e/i.test(entry));
  if (!file) throw new Error(`${name} has no license file to carry along.`);
  return `${name} ${version} (${license})\n\n${readFileSync(join(directory, file), 'utf8').trim()}\n`;
});
writeFileSync(
  join(out, 'THIRD_PARTY_LICENSES.txt'),
  `This package carries these.\n\n${notices.join(`\n${'-'.repeat(72)}\n\n`)}`,
);
copyFileSync(join(root, 'LICENSE'), join(here, 'LICENSE'));
