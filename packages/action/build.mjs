// Bundles the action into one file, because GitHub runs it straight from the repository
// with nothing installed, and writes out the licenses of what the bundle carries.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');

const { metafile } = await build({
  absWorkingDir: root,
  entryPoints: ['packages/action/src/main.ts'],
  outfile: 'action/index.cjs',
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'cjs',
  charset: 'utf8',
  // jsonc-parser's main file loads its parts in a way a bundler can't follow; its module can be.
  mainFields: ['module', 'main'],
  legalComments: 'none',
  metafile: true,
  logLevel: 'warning',
});

const packages = new Map();
for (const input of Object.keys(metafile.inputs)) {
  const match = input.match(/^(.*node_modules\/((?:@[^/]+\/)?[^/]+))\//);
  if (match) packages.set(match[2], join(root, match[1]));
}
const notices = [...packages].sort(([a], [b]) => a.localeCompare(b)).map(([name, directory]) => {
  const { version, license } = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8'));
  const file = existsSync(directory) && readdirSync(directory).find((entry) => /^licen[cs]e/i.test(entry));
  if (!file) throw new Error(`${name} has no license file to carry along.`);
  return `${name} ${version} (${license})\n\n${readFileSync(join(directory, file), 'utf8').trim()}\n`;
});
writeFileSync(
  join(root, 'action/THIRD_PARTY_LICENSES.txt'),
  `index.cjs bundles these packages.\n\n${notices.join(`\n${'-'.repeat(72)}\n\n`)}`,
);
