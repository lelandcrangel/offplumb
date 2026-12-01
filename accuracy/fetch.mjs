// Downloads the design systems the accuracy checks run on, each at a fixed version, into a
// `systems` folder next to this repository. Nothing in them is run.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const sources = JSON.parse(readFileSync(join(import.meta.dirname, 'sources.json'), 'utf8'));
const SYSTEMS = join(import.meta.dirname, '..', '..', 'systems');

/** What a folder was downloaded from, so a change of version downloads it again. */
const stamp = (source) => createHash('sha256').update(JSON.stringify(source)).digest('hex').slice(0, 16);

/** Downloads next to its place and then moves it there, so half a download is never taken for one. */
function download(name, source, into) {
  const target = join(SYSTEMS, name);
  const mark = join(SYSTEMS, `.${name}.stamp`);
  if (existsSync(target) && existsSync(mark) && readFileSync(mark, 'utf8') === stamp(source)) return;
  if (existsSync(target) && !existsSync(mark)) {
    throw new Error(`${target} is there and wasn't downloaded by this script. Move it and run this again.`);
  }
  process.stdout.write(`${name}\n`);
  const work = mkdtempSync(join(SYSTEMS, `.${name}-`));
  try {
    into(work);
    rmSync(target, { recursive: true, force: true });
    renameSync(work, target);
    writeFileSync(mark, stamp(source));
  } catch (error) {
    rmSync(work, { recursive: true, force: true });
    throw error;
  }
}

const run = (command, args, cwd) => execFileSync(command, args, { cwd, stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8' });

mkdirSync(SYSTEMS, { recursive: true });
for (const [name, source] of Object.entries(sources.git)) {
  download(name, source, (work) => {
    const git = (...args) => run('git', args, work);
    git('init', '-q');
    git('remote', 'add', 'origin', `https://github.com/${source.repo}.git`);
    const patterns = source.paths.flatMap((path) => (source.only ?? ['']).map((only) => `/${path}/${only && `**/${only}`}`));
    git('sparse-checkout', 'set', '--no-cone', ...patterns);
    git('fetch', '-q', '--depth', '1', '--filter=blob:none', 'origin', source.commit);
    git('-c', 'advice.detachedHead=false', '-c', 'core.hooksPath=/dev/null', 'checkout', '-q', 'FETCH_HEAD');
    // Only the files are wanted.
    rmSync(join(work, '.git'), { recursive: true });
  });
}
for (const [name, source] of Object.entries(sources.npm)) {
  download(name, source, (work) => {
    const packed = mkdtempSync(join(tmpdir(), 'offplumb-pack-'));
    const [{ filename }] = JSON.parse(
      run('npm', ['pack', source, '--json', '--ignore-scripts', '--pack-destination', packed], packed),
    );
    run('tar', ['-xzf', join(packed, filename.split('/').at(-1)), '-C', work, '--strip-components', '1']);
    rmSync(packed, { recursive: true, force: true });
  });
}
