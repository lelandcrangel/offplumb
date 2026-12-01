// What the rules use of Node, for a page that has no disk. Files come from memory instead.
export const sep = '/';
export const isAbsolute = (path) => path.startsWith('/');
const tidy = (path) => {
  const parts = [];
  for (const part of path.split('/')) {
    if (part === '..') parts.pop();
    else if (part && part !== '.') parts.push(part);
  }
  return `/${parts.join('/')}`;
};
export const resolve = (...paths) =>
  tidy(paths.reduce((all, path) => (path.startsWith('/') ? path : `${all}/${path}`), '/'));
export const join = (...paths) => paths.join('/').replace(/\/+/g, '/');
export const dirname = (path) => path.replace(/\/[^/]*$/, '') || '/';
export const basename = (path) => path.split('/').pop();
export const extname = (path) => basename(path).match(/.(\.[^.]*)$/)?.[1] ?? '';
export const relative = (from, to) => (to.startsWith(`${from}/`) ? to.slice(from.length + 1) : to.replace(/^\//, ''));

const noDisk = () => {
  throw new Error('There is no disk here.');
};
export const existsSync = () => false;
export const readFileSync = noDisk;
export const readdirSync = noDisk;
export const statSync = noDisk;
