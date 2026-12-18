// Code nothing renders, from the twentieth unseen round: Zhizhi's pages that no route imports, with the stylesheets
// only they load, and Qclaw's LoadingScreen and LogViewer, which nothing imports. Readers judged every finding there
// false, because no screen shows them.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { check } from '../src/index.js';
import { unrendered } from '../src/render.js';

function project(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'offplumb-render-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

const VITE = {
  'package.json': JSON.stringify({ name: 'app', private: true, dependencies: { react: '19.0.0' } }),
  'index.html': '<!doctype html><html><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>',
  'src/tokens.css': ':root { --space-md: 16px; --text: #334155 }',
  'src/main.tsx': "import './tokens.css';\nimport App from './App';\nrender(<App />);",
  'src/App.tsx': "import { Page } from './pages/Page';\nexport default function App() { return <Page />; }",
  'src/pages/Page.tsx': "import './Page.css';\nexport const Page = () => <div style={{ color: '#334155' }} />;",
  'src/pages/Page.css': '.page { color: #334155 }',
  'src/pages/Old.tsx': "import './Old.css';\nexport const Old = () => <div style={{ color: '#334155' }} />;",
  'src/pages/Old.css': '.old { color: #334155 }',
};

/** The files among these a project sets aside, by their path in it. */
const aside = (root: string, files: string[]) => [...unrendered(files.map((file) => join(root, file))).keys()].map((file) => file.slice(root.length + 1).replaceAll('\\', '/')).sort();

describe('code nothing renders', () => {
  it('has its findings set aside, kept for --strict and saying why', () => {
    const root = project(VITE);
    const config = { root, css: [join(root, 'src/tokens.css')], themes: [{ name: 'light', selector: ':root' }], styles: [join(root, 'src')] };
    const where = (finding: { file: string; line: number }) => `${finding.file.slice(root.length + 1).replaceAll('\\', '/')}:${finding.line}`;
    expect(check(config).findings.filter(({ severity }) => severity === 'error').map(where).sort()).toEqual(['src/pages/Page.css:1', 'src/pages/Page.tsx:2']);
    const strict = check(config, { strict: true }).findings.filter(({ file }) => /Old\./.test(file));
    expect(strict.map(where).sort()).toEqual(['src/pages/Old.css:1', 'src/pages/Old.tsx:2']);
    expect(strict.every(({ severity, message }) => severity === 'warning' && /Nothing the app's page loads imports this file/.test(message))).toBe(true);
  });

  it('follows lazy routes, aliases, `.js` names for TypeScript files, and paths built under a fixed folder, and leaves stories and served files alone', () => {
    const root = project({
      ...VITE,
      'vite.config.ts': "export default { resolve: { alias: { '@': path.resolve(__dirname, './src') } } };",
      'src/App.tsx':
        "const Page = lazy(() => import('./pages/Page'));\nimport { Card } from '@/Card';\nconst load = (name) => import(`./views/${name}.tsx`);\nconst data = await import(url);",
      'tsconfig.json': JSON.stringify({ compilerOptions: { paths: { '~/*': ['./src/*'] } } }),
      'src/Card.tsx': "import { tone } from './tone.js';\nimport { Badge } from '~/Badge';\nexport const Card = () => null;",
      'src/tone.ts': 'export const tone = 1;',
      'src/Badge.tsx': 'export const Badge = () => null;',
      'src/views/Report.tsx': 'export default () => null;',
      'src/Lonely.tsx': 'export const Lonely = () => null;',
      'src/Lonely.stories.tsx': "import { Lonely } from './Lonely';\nexport default { component: Lonely };",
      'public/legacy.css': '.legacy { color: #334155 }',
    });
    const files = ['src/pages/Page.tsx', 'src/Card.tsx', 'src/tone.ts', 'src/Badge.tsx', 'src/views/Report.tsx', 'src/Lonely.tsx', 'public/legacy.css', 'src/pages/Old.css'];
    expect(aside(root, files)).toEqual(['src/pages/Old.css']);
  });

  it('can’t be told where an import can’t be followed, or a framework loads files by where they are', () => {
    const files = ['src/pages/Old.tsx'];
    expect(aside(project(VITE), files)).toEqual(['src/pages/Old.tsx']);
    expect(aside(project({ ...VITE, 'src/App.tsx': "import { Page } from '~/pages/Page';" }), files)).toEqual([]);
    expect(aside(project({ ...VITE, 'src/App.tsx': "const page = (name) => import('@/pages/' + name);" }), files)).toEqual([]);
    const next = JSON.stringify({ name: 'app', dependencies: { react: '19.0.0', next: '16.0.0' } });
    expect(aside(project({ ...VITE, 'package.json': next }), files)).toEqual([]);
    const vue = JSON.stringify({ name: 'app', dependencies: { vue: '3.5.0' } });
    expect(aside(project({ ...VITE, 'package.json': vue }), files)).toEqual([]);
    // No page that loads code, and not Create React App: there's no entry to start from.
    expect(aside(project({ ...VITE, 'index.html': '<!doctype html><html></html>' }), files)).toEqual([]);
  });
});
