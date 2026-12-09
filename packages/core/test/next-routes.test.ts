// A Next.js app router's routes whose layouts never load the design system's stylesheet, from the sixteenth unseen
// round: the system was loaded only by a route group's layout, `app/(admin)/layout.tsx`, and readers judged the sizes
// on the public pages beside it false, because those pages have a theme of their own.
import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { check, loadConfig } from '../src/index.js';
import { outsideRoutes } from '../src/reach.js';

const fixture = fileURLToPath(new URL('./fixtures/next-routes', import.meta.url));

/** A copy of the fixture outside this repository, so only its own code is read for what it uses. */
function copy(): string {
  const root = mkdtempSync(join(tmpdir(), 'offplumb-routes-'));
  cpSync(fixture, root, { recursive: true });
  return root;
}

function project(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'offplumb-routes-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

const where = (finding: { file: string; line: number }) => `${finding.file.split(/[/\\]src[/\\]/).at(-1)!.replaceAll('\\', '/')}:${finding.line}`;

describe('a Next.js route whose layouts never load the system', () => {
  it('has its findings set aside, kept for --strict and saying why', () => {
    const config = loadConfig(join(copy(), 'offplumb.config.json'));
    expect(check(config).findings.filter(({ severity }) => severity === 'error').map(where).sort()).toEqual([
      'app/(admin)/admin/page.tsx:6',
      'app/(admin)/admin/page.tsx:7',
      'app/_shared/Badge.tsx:3',
      'components/Card.tsx:3',
    ]);
    const aside = check(config, { strict: true }).findings.filter((finding) => where(finding).startsWith('app/category/'));
    expect(aside.map(where).sort()).toEqual(['app/category/[slug]/page.tsx:6', 'app/category/[slug]/page.tsx:7']);
    expect(aside.every(({ severity, message }) => severity === 'warning' && /Next\.js route whose layouts never load/.test(message))).toBe(true);
  });

  it('isn’t a route whose layout loads the system from its package, while another package’s stylesheet doesn’t count', () => {
    const page = "export default function Page() { return <div style={{ padding: '20px' }} />; }";
    const root = project({
      'package.json': JSON.stringify({ name: 'app', private: true, dependencies: { next: '16.0.0' } }),
      'node_modules/@acme/system/styles.css': ':root { --acme-spacing-lg: 20px }',
      'node_modules/nprogress/nprogress.css': '#nprogress { color: red }',
      'app/layout.tsx': "import 'nprogress/nprogress.css';\nimport { readFile } from 'fs';\nexport default function Root({ children }) { return children; }",
      'app/(app)/layout.tsx': "import '@acme/system/styles.css';\nexport default function App({ children }) { return children; }",
      'app/(app)/home/page.tsx': page,
      'app/about/page.tsx': page,
    });
    const found = outsideRoutes([join(root, 'app/(app)/home/page.tsx'), join(root, 'app/about/page.tsx')], [join(root, 'node_modules/@acme/system/styles.css')]);
    expect([...found.keys()].map((file) => file.slice(root.length + 1).replaceAll('\\', '/'))).toEqual(['app/about/page.tsx']);
  });

  // OwlRecruit's global-error.tsx, from the seventeenth unseen round: it renders its own <html>, outside Mantine.
  it('is the global error page, which no layout wraps, unless it loads the system itself', () => {
    const page = "export default function Page() { return <div style={{ padding: '20px' }} />; }";
    const files = {
      'package.json': JSON.stringify({ name: 'app', private: true, dependencies: { next: '16.0.0' } }),
      'node_modules/@acme/system/styles.css': ':root { --acme-spacing-lg: 20px }',
      'app/layout.tsx': "import '@acme/system/styles.css';\nexport default function Root({ children }) { return children; }",
      'app/page.tsx': page,
      'app/global-error.tsx': "'use client';\nexport default function GlobalError() { return <html><body style={{ padding: '20px' }} /></html>; }",
      'app/error.tsx': page,
    };
    const css = (root: string) => [join(root, 'node_modules/@acme/system/styles.css')];
    const at = (root: string, ...paths: string[]) => paths.map((path) => join(root, path));
    const plain = project(files);
    const found = outsideRoutes(at(plain, 'app/page.tsx', 'app/global-error.tsx', 'app/error.tsx'), css(plain));
    expect([...found.keys()].map((file) => file.slice(plain.length + 1).replaceAll('\\', '/'))).toEqual(['app/global-error.tsx']);
    expect(found.get(join(plain, 'app/global-error.tsx'))).toMatch(/global error page/);
    // One that loads the stylesheet itself is in reach, and so is one in a route's folder, which is an ordinary page there.
    const loads = project({ ...files, 'app/global-error.tsx': `import '@acme/system/styles.css';\n${files['app/global-error.tsx']}`, 'app/blog/global-error.tsx': page });
    expect(outsideRoutes(at(loads, 'app/global-error.tsx', 'app/blog/global-error.tsx'), css(loads)).size).toBe(0);
  });

  it('isn’t a route whose layouts import something that can’t be followed, or a project that isn’t on Next.js', () => {
    const page = "export default function Page() { return <div style={{ padding: '20px' }} />; }";
    const files = {
      'tokens.css': ':root { --spacing-lg: 20px }',
      'app/layout.tsx': "import { Providers } from '~generated/providers';\nexport default function Root({ children }) { return children; }",
      'app/page.tsx': page,
    };
    const unknown = project({ ...files, 'package.json': JSON.stringify({ name: 'app', private: true, dependencies: { next: '16.0.0' } }) });
    expect(outsideRoutes([join(unknown, 'app/page.tsx')], [join(unknown, 'tokens.css')]).size).toBe(0);
    const other = project({ ...files, 'app/layout.tsx': 'export default 1;', 'package.json': JSON.stringify({ name: 'app', private: true }) });
    expect(outsideRoutes([join(other, 'app/page.tsx')], [join(other, 'tokens.css')]).size).toBe(0);
  });
});
