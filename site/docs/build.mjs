// Makes the docs: the pages in pages/, with what Offplumb says about the examples put in.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { changelogHtml, latestVersion } from './changelog.mjs';
import { RULES, SETUPS } from './examples.mjs';
import { runRules, runSetups, runStart } from './run.mjs';

const here = import.meta.dirname;
/** In the order they're read. The first is /docs/ itself. */
const ORDER = ['start', 'themes', 'rules', 'results', 'pull-requests', 'agents', 'config', 'help', 'changelog'];
const KEYS = ['css', 'tokens', 'tokenPrefix', 'themes', 'include', 'reads', 'palette', 'allow', 'styles', 'scales', 'rem', 'pairs'];

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Text with `names` in it, such as a message. A token's name is set as code. */
const withCode = (text) => escape(text).replace(/(?<![\w-])--[a-z][\w-]*\w/g, '<code>$&</code>');
const pathOf = (slug) => (slug === ORDER[0] ? '/docs/' : `/docs/${slug}/`);

const paint = (text, { isOutput, isSwap }) =>
  escape(text)
    .split('\n')
    .map((line) => {
      if (isOutput && /^✖/.test(line)) return `<span class="bad">${line}</span>`;
      if (isOutput && /^✔/.test(line)) return `<span class="good">${line}</span>`;
      if (isSwap && line.startsWith('- ')) return `<del>${line.slice(2)}</del>`;
      if (isSwap && line.startsWith('+ ')) return `<ins>${line.slice(2)}</ins>`;
      return line;
    })
    .join(isSwap ? '' : '\n');

function code(title, text, { isOutput = false, isSwap = false, isWrong = false } = {}) {
  if (/\.config\.json$/.test(title)) {
    const unknown = Object.keys(JSON.parse(text)).filter((key) => !KEYS.includes(key));
    if (unknown.length) throw new Error(`A config in the docs has ${unknown.join(', ')}, which isn't an option.`);
  }
  const copy = isOutput || isSwap || isWrong ? '' : '<button type="button" class="copy">Copy</button>';
  // It can scroll sideways, so it can be reached with a keyboard.
  const body = `<pre tabindex="0"${isSwap ? ' class="swap"' : ''}><code>${paint(text, { isOutput, isSwap })}</code></pre>`;
  return `<figure class="code${isOutput || title === 'Terminal' ? ' terminal' : ''}"><figcaption>${escape(title)}${copy}</figcaption>${body}</figure>`;
}

function rules(said) {
  return RULES.map((rule) => {
    const messages = said.get(rule.id).map(({ severity, message }) => `<p class="said"><span class="${severity}">${severity === 'error' ? '✖ Error' : '⚠ Warning'}</span> ${withCode(message)}</p>`);
    return `<section class="rule" aria-labelledby="${rule.id}">
      <h2 id="${rule.id}"><code>${rule.id}</code>${rule.isNew ? ' <span class="new">New in 0.6</span>' : ''}<span class="plain">${rule.title}</span></h2>
      <p>${rule.why}</p>
      ${rule.shown ? `<p class="where">Where the tokens are:</p>${code('theme.css', rule.shown)}` : ''}
      <div class="pair-of">
        <div class="hung off"><p class="state">Off plumb: wrong</p>${code(rule.where, rule.bad, { isWrong: true })}</div>
        <div class="hung"><p class="state">Plumb: right</p>${code(rule.where, rule.good)}</div>
      </div>
      <div class="says"><p class="label">What Offplumb says</p>${messages.join('')}</div>
      <dl class="terms">
        <div><dt>Fix it</dt><dd>${rule.fix}</dd></div>
        <div><dt>Error or warning</dt><dd>${rule.severity}</dd></div>
        <div><dt>Not reported</dt><dd>${rule.quiet}</dd></div>
      </dl>
    </section>`;
  }).join('\n');
}

const setup = (name) => {
  const { config, files } = SETUPS[name];
  const lines = JSON.stringify(config, null, 2)
    // Short lists on one line, as a person would write them.
    .replace(/\[\s+("[^"]*"(?:,\s+"[^"]*")*)\s+\]/g, (_, list) => `[${list.replace(/,\s+/g, ', ')}]`)
    .replace(/\{\s+("name":[^{}]*?)\s+\}/g, (_, inside) => `{ ${inside.replace(/\s*\n\s*/g, ' ')} }`);
  return `<div class="two">${code('offplumb.config.json', lines)}<div class="stack">${Object.entries(files).map(([title, text]) => code(title, text)).join('')}</div></div>`;
};

export function buildDocs(out) {
  runSetups();
  const said = runRules();
  const start = runStart();
  const template = readFileSync(join(here, 'template.html'), 'utf8');

  const pages = ORDER.map((slug) => {
    const source = readFileSync(join(here, 'pages', `${slug}.html`), 'utf8');
    const [head, title, nav, description] = source.match(/^<!-- title: (.*?) \| nav: (.*?) \| description: (.*?) -->\n/);
    const body = source
      .slice(head.length)
      .replace(/\{\{file (.*?)\}\}/g, (_, file) => readFileSync(join(here, file), 'utf8').trim())
      .replace(/\{\{start (\w+)\}\}/g, (_, part) => start[part])
      .replace(/<pre data-title="(.*?)"( data-output)?( data-swap)?>([\s\S]*?)<\/pre>/g, (_, title, isOutput, isSwap, text) =>
        code(title, text, { isOutput: Boolean(isOutput), isSwap: Boolean(isSwap) }),
      )
      .replace(/<p>(\{\{.*?\}\})<\/p>/g, '$1')
      .replace(/\{\{setup (\w+)\}\}/g, (_, name) => setup(name))
      .replace('{{rules}}', () => rules(said))
      .replace('{{changelog}}', () => changelogHtml(join(here, '../..')))
      .replaceAll('{{latest}}', () => latestVersion(join(here, '../..')))
      // A heading can be linked to.
      .replace(/<(h[23]) id="([\w-]+)">([\s\S]*?)<\/\1>/g, (_, tag, id, text) => `<${tag} id="${id}">${text} <a class="anchor" href="#${id}" aria-label="Link to this part">#</a></${tag}>`);
    const parts = [...body.matchAll(/<h2 id="([\w-]+)">([\s\S]*?) <a class="anchor"/g)].map(([, id, text]) => ({
      id,
      text: (text.match(/^<code>(.*?)<\/code>/)?.[0] ?? text).replace(/^\d\. /, ''),
    }));
    return { slug, title, nav, description, body, parts };
  });

  // A link to a page or a part that isn't there stops the build.
  const ids = new Map(pages.map(({ slug, body }) => [pathOf(slug), new Set([...body.matchAll(/ id="([\w-]+)"/g)].map(([, id]) => id))]));
  for (const { slug, body } of pages) {
    for (const [, href] of body.matchAll(/href="((?:\/docs\/|#)[^"]*)"/g)) {
      const [path, id] = href.startsWith('#') ? [pathOf(slug), href.slice(1)] : href.split('#');
      if (!ids.has(path) || (id && !ids.get(path).has(id))) throw new Error(`${slug}.html links to ${href}, which isn't there.`);
    }
  }

  for (const [at, page] of pages.entries()) {
    const list = pages
      .map((each) => {
        const isHere = each === page;
        const parts = isHere ? `<ol class="parts">${each.parts.map(({ id, text }) => `<li><a href="#${id}">${text}</a></li>`).join('')}</ol>` : '';
        return `<li${isHere ? ' class="here"' : ''}><a href="${pathOf(each.slug)}"${isHere ? ' aria-current="page"' : ''}>${each.nav}</a>${parts}</li>`;
      })
      .join('');
    const step = (each, label, rel) => (each ? `<a rel="${rel}" href="${pathOf(each.slug)}"><span>${label}</span>${each.title}</a>` : '<span></span>');
    const html = template
      .replaceAll('{{title}}', escape(page.title))
      .replaceAll('{{description}}', escape(page.description))
      .replaceAll('{{path}}', pathOf(page.slug))
      .replace('{{nav}}', () => list)
      .replace('{{body}}', () => page.body)
      .replace('{{steps}}', () => step(pages[at - 1], 'Before', 'prev') + step(pages[at + 1], 'Next', 'next'));
    const directory = join(out, pathOf(page.slug));
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, 'index.html'), html);
  }
  return pages.map(({ slug }) => pathOf(slug));
}
