// The changelog page, made from CHANGELOG.md when the docs are built, so the two can't differ. It reads only what
// that file uses: releases as `## 0.8.3 (2026-12-04)`, paragraphs, `- ` lists, `code`, **bold** and [links](…).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const REPO = 'https://github.com/lelandcrangel/offplumb';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Where a link in the file goes from the site: the docs stay on it, and the repository's files go to GitHub. */
function hrefOf(target) {
  if (target.startsWith('https://offplumb.com/')) return target.slice('https://offplumb.com'.length);
  if (/^https?:\/\//.test(target)) return target;
  const [path, part] = target.split('#');
  // A file is shown as a file, a folder as a folder.
  const kind = /\.\w+$/.test(path) ? 'blob' : 'tree';
  return `${REPO}/${kind}/main/${path}${part ? `#${part}` : ''}`;
}

function inline(text) {
  const codes = [];
  // Code first, and kept aside, so nothing inside it is read as bold or a link.
  const held = text.replace(/`([^`]+)`/g, (_, code) => `\u0000${codes.push(code) - 1}\u0000`);
  return escape(held)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, target) => {
      const href = hrefOf(target.replace(/&amp;/g, '&'));
      const away = href.startsWith('http') ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${escape(href)}"${away}>${label}</a>`;
    })
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // A command wraps between its words, where a name stays in one piece.
    .replace(/\u0000(\d+)\u0000/g, (_, index) => {
      const code = codes[Number(index)];
      return `<code${code.includes(' ') ? ' class="words"' : ''}>${escape(code)}</code>`;
    });
}

const dated = (date) => {
  const [year, month, day] = date.split('-').map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
};

/** The newest version released, for pinning. */
export function latestVersion(root) {
  return readFileSync(join(root, 'CHANGELOG.md'), 'utf8').match(/^## (\d+\.\d+\.\d+) \(/m)[1];
}

/** The file's releases as HTML: a heading for each, with its date below. */
export function changelogHtml(root) {
  const text = readFileSync(join(root, 'CHANGELOG.md'), 'utf8').replace(/\r\n/g, '\n');
  const out = [];
  let list = null;
  // What comes before the first release says what a version number means, which the page says itself.
  let started = false;
  const closeList = () => {
    if (list) out.push(`<ul>${list.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>`);
    list = null;
  };
  for (const block of text.split(/\n{2,}/)) {
    const lines = block.trim().split('\n');
    if (!lines[0]) continue;
    if (/^# /.test(lines[0])) continue;
    const release = lines[0].match(/^## (\S+)(?: \((\d{4}-\d{2}-\d{2})\))?$/);
    if (release) {
      closeList();
      started = true;
      const [, version, date] = release;
      if (version === 'Unreleased') {
        out.push('<h2 id="unreleased">Not released yet</h2>');
      } else {
        out.push(`<h2 id="v${version.replace(/\./g, '-')}">${escape(version)}</h2>`);
        if (date) out.push(`<p class="released"><time datetime="${date}">${dated(date)}</time></p>`);
      }
      continue;
    }
    if (!started) continue;
    if (/^## /.test(lines[0])) throw new Error(`CHANGELOG.md has a heading the changelog page can't read: ${lines[0]}`);
    if (lines[0].startsWith('- ')) {
      // A list goes on across blank lines; a line that doesn't start one adds to the item before.
      list ??= [];
      for (const line of lines) {
        if (line.startsWith('- ')) list.push(line.slice(2));
        else list[list.length - 1] += ` ${line.trim()}`;
      }
      continue;
    }
    closeList();
    out.push(`<p>${inline(lines.join(' '))}</p>`);
  }
  closeList();
  return out.join('\n');
}
