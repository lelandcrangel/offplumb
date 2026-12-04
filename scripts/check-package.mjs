// Packs the npm package, installs it somewhere empty with no network, and uses it as a stranger
// would: what's in the tarball is what runs.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const work = mkdtempSync(join(tmpdir(), 'offplumb-package-'));
const shell = process.platform === 'win32';
// Run by `npm publish`, this would take on its settings, a dry run's among them.
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^npm_/i.test(name)));
const npm = (args, cwd) => execFileSync('npm', args, { cwd, shell, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

function assert(condition, message) {
  if (!condition) throw new Error(message);
  console.log(`✔ ${message}`);
}

const app = join(work, 'my app');
mkdirSync(join(app, 'src'), { recursive: true });

const [packed] = JSON.parse(npm(['pack', '--json', '--ignore-scripts', '-w', 'offplumb', '--pack-destination', work], root));
const files = packed.files.map(({ path }) => path);
assert(files.includes('README.md') && files.includes('LICENSE'), 'the package has a README and a license');
assert(files.every((path) => /^(?:dist\/|README\.md$|LICENSE$|package\.json$)/.test(path)), `nothing else is in it (${files.length} files, ${Math.round(packed.unpackedSize / 1024)} KB)`);

writeFileSync(join(app, 'package.json'), '{ "name": "my-app", "private": true }');
npm(['install', '--offline', '--no-audit', '--no-fund', join(work, packed.filename)], app);
assert(readdirSync(join(app, 'node_modules')).filter((name) => !name.startsWith('.')).join() === 'offplumb', 'it installs nothing else, and needs no network');

const shipped = readdirSync(join(app, 'node_modules/offplumb/dist')).map((name) => readFileSync(join(app, 'node_modules/offplumb/dist', name), 'utf8'));
assert(!shipped.some((text) => text.includes(root) || /\/Users\/|[A-Z]:\\\\Users/.test(text)), 'nothing in it is from this computer');

const bin = join(app, 'node_modules', '.bin', shell ? 'offplumb.cmd' : 'offplumb');
const offplumb = (...args) => {
  try {
    const out = execFileSync(shell ? `"${bin}"` : bin, args, { cwd: app, shell, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return { code: 0, out };
  } catch (error) {
    return { code: error.status, out: `${error.stdout}${error.stderr}` };
  }
};

const { version } = JSON.parse(readFileSync(join(root, 'packages/cli/package.json'), 'utf8'));
assert(offplumb('--version').out.trim() === version, `--version says ${version}`);
const lost = offplumb('check');
assert(lost.code === 2 && lost.out.includes('Config not found'), 'without a config, it says so');

// The config on the package's own page.
const readme = readFileSync(join(app, 'node_modules/offplumb/README.md'), 'utf8').replaceAll('\r\n', '\n');
writeFileSync(join(app, 'offplumb.config.json'), readme.match(/```json\n(\{\n  "css"[\s\S]*?)```/)[1]);
mkdirSync(join(app, 'src/components'));
const theme = (badge) => `:root { --gray-100: #f1f5f9; --gray-700: #334155; --surface: var(--gray-100); --badge-bg: var(${badge}); }
[data-theme='dark'] { --surface: var(--gray-700); }\n`;
writeFileSync(join(app, 'src/theme.css'), theme('--gray-100'));
writeFileSync(join(app, 'src/components/card.css'), '.card { color: #334155; background: var(--surface); border-color: var(--nope); }\n');

const broken = offplumb('check', '--json');
const rules = JSON.parse(broken.out).findings.map(({ rule }) => rule);
assert(broken.code === 1 && rules.join() === 'theme-static-color,raw-color,unknown-token', 'the config in the README finds three mistakes');
const paged = offplumb('check', '--html', 'report.html');
const page = existsSync(join(app, 'report.html')) ? readFileSync(join(app, 'report.html'), 'utf8') : '';
assert(paged.code === 1 && page.includes('<h1>2 problems</h1>') && page.includes('data-rule="unknown-token"'), '--html writes the report as a page');
rmSync(join(app, 'report.html'));

const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: app, stdio: 'pipe' });
writeFileSync(join(app, '.gitignore'), 'node_modules\n');
git('init', '-q');
git('add', '-A');
git('commit', '-qm', 'before');
assert(offplumb('check', '--diff', 'HEAD').code === 0, '--diff leaves what was there');
writeFileSync(join(app, 'src/components/card.css'), '.card { color: #334155; background: var(--surface); border-color: var(--nope); }\n.new { color: #123456; background: var(--surface); }\n');
assert(offplumb('check', '--diff', 'HEAD').code === 1, '--diff finds what is new');

writeFileSync(join(app, 'src/theme.css'), theme('--surface'));
writeFileSync(join(app, 'src/components/card.css'), '.card { background: var(--surface); }\n');
assert(offplumb('check').code === 0, 'it passes the fix');

// The MCP server, spoken to as an agent would.
const server = spawn(shell ? `"${bin}"` : bin, ['mcp'], { cwd: app, shell, stdio: ['pipe', 'pipe', 'inherit'] });
const answers = new Map();
let buffer = '';
server.stdout.on('data', (chunk) => {
  buffer += chunk;
  for (let end; (end = buffer.indexOf('\n')) !== -1; buffer = buffer.slice(end + 1)) {
    const message = JSON.parse(buffer.slice(0, end));
    answers.get(message.id)?.(message.result ?? message.error);
  }
});
const ask = (id, method, params) =>
  new Promise((done, fail) => {
    answers.set(id, done);
    setTimeout(() => fail(new Error(`The MCP server didn't answer ${method}.`)), 15_000).unref();
    server.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
  });
const hello = await ask(1, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'check', version: '1' } });
assert(hello.serverInfo.name === 'offplumb' && hello.serverInfo.version === version, `the MCP server starts, and says ${version}`);
server.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);
const { tools } = await ask(2, 'tools/list', {});
assert(tools.map(({ name }) => name).sort().join() === 'check_changes,check_code,check_files,find_token', 'it has its four tools');
const checked = await ask(3, 'tools/call', { name: 'check_code', arguments: { path: 'src/components/x.css', code: '.x { color: #334155 }' } });
assert(JSON.stringify(checked).includes('raw-color'), 'it checks code');
const gone = Promise.race([
  new Promise((done) => server.on('exit', () => done(true))),
  new Promise((done) => setTimeout(() => done(false), 10_000).unref()),
]);
server.stdin.end();
assert(await gone, 'it stops when the agent does');

rmSync(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
