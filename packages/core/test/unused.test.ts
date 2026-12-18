import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { check } from '../src/index.js';
import { classesIn } from '../src/unused.js';

/** A project on disk, from paths and their text. */
function project(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'offplumb-unused-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

const APP = {
  'package.json': JSON.stringify({ name: 'app', private: true }),
  'src/tokens.css': ':root { --text: #334155 }',
};

/** The classes whose rules a strict check sets aside, and the ones whose findings stay errors. */
function verdicts(root: string, styles: string[]) {
  const config = {
    root,
    css: [join(root, 'src/tokens.css')],
    themes: [{ name: 'light', selector: ':root' }],
    styles: styles.map((path) => join(root, path)),
  };
  const strict = check(config, { strict: true }).findings.filter(({ rule }) => rule === 'raw-color');
  const plain = check(config).findings.filter(({ rule }) => rule === 'raw-color');
  return {
    aside: strict.filter(({ maybe }) => maybe).map(({ message }) => message.match(/uses `\.([\w-]+)`|links (\S+), so/)?.slice(1).find(Boolean)),
    errors: plain.filter(({ severity }) => severity === 'error').length,
    maybes: check(config).maybes,
  };
}

describe('rules that can never apply', () => {
  it('sets aside a rule whose class nothing uses, and keeps the ones the markup uses', () => {
    const root = project({
      ...APP,
      'src/main.tsx': "import './app.css';\nexport const Card = () => <div className=\"card\"><p className={`badge-${tone}`} /></div>;",
      'src/app.css':
        '.card { color: #334155 }\n.old-card { color: #334155 }\n.card .old-title, .card p { color: #334155 }\n.badge-info { color: #334155 }',
    });
    const result = verdicts(root, ['src/app.css']);
    // `.card p` can apply, so the rule it shares with `.old-title` can; `badge-${tone}` can make `.badge-info`.
    expect(result.aside).toEqual(['old-card']);
    expect(result.errors).toBe(3);
    expect(result.maybes).toBe(1);
  });

  it('doesn’t take a name built for an id as a class prefix', () => {
    // OpenStroid, from the twentieth unseen round: `id={`settings-${id}`}` kept every `.settings-*` class as used.
    const root = project({
      ...APP,
      'src/main.tsx':
        "import './app.css';\nexport const Section = ({ id }) => <section id={`settings-${id}`} className=\"settings-section\"><a href={`#settings-${id}`} /></section>;",
      'src/app.css': '.settings-section { color: #334155 }\n.settings-thanks-status { color: #334155 }',
    });
    expect(verdicts(root, ['src/app.css']).aside).toEqual(['settings-thanks-status']);
  });

  it("sets aside a stylesheet nothing imports, unless the code puts stylesheet names together", () => {
    const files = {
      ...APP,
      'src/main.tsx': "import './app.css';\nexport const Card = () => <div className=\"card\" />;",
      'src/app.css': '.card { color: #334155 }',
      'src/old.css': '.card { color: #334155 }',
    };
    expect(verdicts(project(files), ['src/app.css', 'src/old.css']).aside).toEqual(['old.css']);
    const built = project({ ...files, 'src/theme.ts': 'link.href = `/themes/${name}.css`;' });
    expect(verdicts(built, ['src/app.css', 'src/old.css']).aside).toEqual([]);
  });

  it("doesn't take TypeScript's `declare module '*.css'` for code that loads stylesheets by a pattern", () => {
    // Vite's React template: App.css is left behind once App.tsx stops importing it, and its rules have no class.
    const files = {
      ...APP,
      'src/vite-env.d.ts': "/// <reference types=\"vite/client\" />\ndeclare module '*.css' {\n  const content: string;\n  export default content;\n}\n",
      'src/main.tsx': "import './index.css';\nexport const App = () => <div className=\"card\" />;",
      'src/index.css': '.card { color: #334155 }\nbody { color: #334155 }',
      'src/App.css': '#root { color: #334155 }\nbody { color: #334155 }',
    };
    const leftover = verdicts(project(files), ['src/index.css', 'src/App.css']);
    expect(leftover.aside).toEqual(['App.css', 'App.css']);
    // What's imported is still reported, id and element rules too, and a real pattern still loads them all.
    expect(leftover.errors).toBe(2);
    expect(leftover.maybes).toBe(2);
    const globbed = project({ ...files, 'src/themes.ts': "import.meta.glob('./*.css', { eager: true });" });
    expect(verdicts(globbed, ['src/index.css', 'src/App.css']).aside).toEqual([]);
  });

  it("reads a CSS module's classes off the object it's imported as", () => {
    const root = project({
      ...APP,
      'src/Card.tsx': "import styles from './Card.module.css';\nexport const Card = () => <div className={styles.cardTitle} />;",
      'src/Card.module.css': '.card-title { color: #334155 }\n.unused-thing { color: #334155 }',
      'src/Input.tsx': "import classes from './Input.module.css';\nexport const theme = { classNames: classes };",
      'src/Input.module.css': '.input { color: #334155 }\n.label { color: #334155 }',
      'src/Tone.tsx': "import styles from './Tone.module.css';\nexport const tone = (name) => styles[toneName(name)];",
      'src/Tone.module.css': '.toneSuccess { color: #334155 }',
    });
    expect(verdicts(root, ['src/Card.module.css', 'src/Input.module.css', 'src/Tone.module.css']).aside).toEqual(['unused-thing']);
  });

  it("looks for a CSS module's classes only in the files that import it", () => {
    const root = project({
      ...APP,
      'src/Hint.tsx': "import classes from './Hint.module.css';\nexport const Hint = () => <span className={classes.tooltip} />;",
      'src/Hint.module.css': '.tooltip { color: #334155 }',
      // Nothing that imports Score.module.css reads `.tooltip` or `.description` off it.
      // Handing another module on whole there doesn't make this one whole.
      'src/Score.tsx':
        "import classes from './Score.module.css';\nimport fields from './Field.module.css';\nexport const Score = () => <Input classNames={fields} className={classes.total} />;",
      'src/Field.module.css': '.field { color: #334155 }',
      'src/Score.module.css': '.total { color: #334155 }\n.tooltip { color: #334155 }\n.description { color: #334155 }',
      'src/Page.tsx': "export const Page = () => <p className=\"description\" />;",
      // Through an alias, and by name.
      'src/Badge.tsx': "import { badge } from '@/ui/Badge.module.css';\nexport const Badge = () => <i className={badge} />;",
      'src/ui/Badge.module.css': '.badge { color: #334155 }\n.badge-old { color: #334155 }',
      // Handed on whole, so any of its classes can be used.
      'src/theme.ts': "export { default as inputClasses } from './Input.module.css';",
      'src/Input.module.css': '.input { color: #334155 }\n.label { color: #334155 }',
    });
    const styles = ['src/Hint.module.css', 'src/Score.module.css', 'src/Field.module.css', 'src/ui/Badge.module.css', 'src/Input.module.css'];
    expect(verdicts(root, styles).aside).toEqual(['tooltip', 'description', 'badge-old']);
  });

  it("leaves a library's classes alone: ones it puts together, ones a package names or builds, and a build's names for modules", () => {
    const root = project({
      ...APP,
      'package.json': JSON.stringify({ name: 'app', private: true, dependencies: { router: '^1.0.0' } }),
      'node_modules/router/package.json': JSON.stringify({ version: '1.0.0' }),
      'node_modules/router/index.js': "link.classList.add(isCurrent ? 'nav-current' : 'nav-other', `nav-level-${depth}`);",
      'vite.config.ts': "export default { css: { modules: { generateScopedName: 'fs-[name]-[local]' } } };",
      'src/main.tsx': "import './app.css';\nexport const Nav = () => <nav className=\"nav\" />;",
      'src/app.css':
        '.nav { color: #334155 }\n.nav-current { color: #334155 }\n.nav-level-1 { color: #334155 }\n.mantine-Button-root { color: #334155 }\n.fs-player-bar-module-container { color: #334155 }\n.gone { color: #334155 }',
    });
    expect(verdicts(root, ['src/app.css']).aside).toEqual(['gone']);
  });

  it("calls nothing unused where the code that uses the classes isn't there to read", () => {
    // A published package's classes are for the projects that use it.
    const library = project({
      'package.json': JSON.stringify({ name: 'kit', exports: { '.': './index.js' } }),
      'src/tokens.css': ':root { --text: #334155 }',
      'src/index.ts': "export const card = 'card';",
      'src/kit.css': '.card { color: #334155 }\n.card-tall { color: #334155 }',
    });
    expect(verdicts(library, ['src/kit.css']).aside).toEqual([]);
    // None of a stylesheet's classes are named: its users are somewhere else, as in a checkout of only some folders.
    const elsewhere = project({ ...APP, 'src/main.ts': "import './widget.css';", 'src/widget.css': '.widget { color: #334155 }' });
    expect(verdicts(elsewhere, ['src/widget.css']).aside).toEqual([]);
    // No code at all.
    const bare = project({ ...APP, 'src/app.css': '.card { color: #334155 }' });
    expect(verdicts(bare, ['src/app.css']).aside).toEqual([]);
  });

  it("doesn't count a class that only a test or a README's example names", () => {
    const root = project({
      ...APP,
      'src/main.tsx': "import './app.css';\nexport const Card = () => <div className=\"card\" />;",
      'src/main.test.tsx': "expect(container.querySelector('.old-card')).toBeNull();",
      'README.md': 'Use `.old-card` for a tall card:\n\n```html\n<div class="old-card"></div>\n```\n',
      'src/app.css': '.card { color: #334155 }\n.old-card { color: #334155 }',
    });
    expect(verdicts(root, ['src/app.css']).aside).toEqual(['old-card']);
  });

  it('finds the classes a selector needs, and not the ones it only rules out', () => {
    expect(classesIn('.card:not(.is-open) > .card-title[data-x=".y"]')).toEqual(['card', 'card-title']);
    expect(classesIn(':is(.a, .b) .c::before')).toEqual(['c']);
    expect(classesIn('.md\\:flex')).toEqual([]);
  });
});
