import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { getNodeValue, parseTree, printParseErrorCode, type Node, type ParseError } from 'jsonc-parser';
import { cssColor, isColorObject } from './color.js';
import type { Declaration, ThemeLayers } from './css-vars.js';
import { ThemeResolver } from './resolve.js';
import type { ThemeConfig } from './types.js';

interface Token {
  kind: 'token';
  /** The token as written, for `valueAt` to look in. */
  raw: Record<string, unknown>;
  value: unknown;
  /** The whole file, for JSON pointers. */
  document: unknown;
  file: string;
  line: number;
}

interface Group {
  kind: 'group';
  children: Map<string, Token | Group>;
  /** The group this one starts from, as a dotted path. */
  extends?: string;
  file: string;
  line: number;
}

type Entry = { path: string[]; token: Token };

const at = (place: { file: string; line: number }) => `${place.file}:${place.line}`;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Style Dictionary's `name/kebab`: the path in kebab case, without a trailing `$root`. */
export function cssName(path: string[], prefix?: string): string {
  const named = path.at(-1) === '$root' ? path.slice(0, -1) : path;
  const words = [...(prefix ? [prefix] : []), ...named]
    .join(' ')
    .replace(/([\p{Ll}\d])(\p{Lu})/gu, '$1 $2')
    .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2')
    .split(/[^\p{L}\d]+/u)
    .filter(Boolean);
  return `--${words.join('-').toLowerCase()}`;
}

/** Files as given, and every JSON file under a directory. */
function expand(paths: string[]): string[] {
  return paths.flatMap((given) => {
    const path = resolve(given);
    if (!existsSync(path)) throw new Error(`Token file not found: ${path}`);
    if (!statSync(path).isDirectory()) return [path];
    return readdirSync(path, { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name))
      .flatMap((entry) => {
        const child = join(path, entry.name);
        if (entry.isDirectory()) return expand([child]);
        // Tokens Studio's `$themes.json` and resolver documents aren't tokens.
        const isTokens = /\.jsonc?$/.test(entry.name) && !/^\$|\.resolver\.json$/.test(entry.name);
        return isTokens ? [child] : [];
      });
  });
}

function readFile(file: string): Group {
  if (basename(file).endsWith('.resolver.json')) {
    throw new Error(`${file}: resolver documents aren't supported yet. List the token files themselves.`);
  }
  const text = readFileSync(file, 'utf8');
  const errors: ParseError[] = [];
  const tree = parseTree(text, errors, { allowTrailingComma: true });
  const lineAt = (offset: number) => text.slice(0, offset).split('\n').length;
  const [error] = errors;
  if (error) throw new Error(`${file}:${lineAt(error.offset)}: ${printParseErrorCode(error.error)}`);
  if (tree?.type !== 'object') throw new Error(`${file}: a token file must be a JSON object.`);

  const document: unknown = getNodeValue(tree);
  // Style Dictionary doesn't mix the two spellings in one set, so a file is one or the other.
  const valueKey = /"\$(?:value|ref)"\s*:/.test(text) ? '$value' : 'value';
  const property = (node: Node, key: string) =>
    node.children?.find((child) => child.children?.[0]?.value === key)?.children?.[1];
  const isToken = (node: Node) =>
    property(node, valueKey) !== undefined ||
    (valueKey === '$value' && typeof property(node, '$ref')?.value === 'string');

  const readGroup = (node: Node): Group => {
    const group: Group = { kind: 'group', children: new Map(), file, line: lineAt(node.offset) };
    for (const child of node.children ?? []) {
      const [keyNode, valueNode] = child.children ?? [];
      if (!keyNode || !valueNode) continue;
      const key = keyNode.value as string;
      if (key === '$extends' && typeof valueNode.value === 'string') {
        group.extends = valueNode.value.replace(/^\{|\}$/g, '').trim();
        continue;
      }
      if ((key.startsWith('$') && key !== '$root') || valueNode.type !== 'object') continue;
      if (!isToken(valueNode)) {
        group.children.set(key, readGroup(valueNode));
        continue;
      }
      const line = lineAt(keyNode.offset);
      const nested = valueNode.children?.find((inner) => {
        const [innerKey, innerValue] = inner.children ?? [];
        return (
          valueKey === '$value' &&
          innerValue?.type === 'object' &&
          !String(innerKey?.value).startsWith('$') &&
          isToken(innerValue)
        );
      });
      if (nested) {
        throw new Error(
          `${file}:${line}: "${key}" has a value and also holds the token ` +
            `"${nested.children![0]!.value}". Move its own value to "$root".`,
        );
      }
      const raw = getNodeValue(valueNode) as Record<string, unknown>;
      const value = valueKey in raw ? raw[valueKey] : { $ref: raw.$ref };
      group.children.set(key, { kind: 'token', raw, value, document, file, line });
    }
    return group;
  };
  return readGroup(tree);
}

/** Merges `from` into `into`. A later token replaces an earlier one whole. */
function merge(into: Group, from: Group) {
  if (from.extends) into.extends = from.extends;
  for (const [key, node] of from.children) {
    const existing = into.children.get(key);
    if (existing?.kind === 'group' && node.kind === 'group') merge(existing, node);
    else into.children.set(key, node);
  }
}

function readSet(files: string[]): Group {
  const root: Group = { kind: 'group', children: new Map(), file: files[0] ?? '', line: 1 };
  for (const file of expand(files)) merge(root, readFile(file));
  return root;
}

function find(root: Group, path: string): Token | Group | undefined {
  let node: Token | Group | undefined = root;
  for (const key of path.split('.')) node = node?.kind === 'group' ? node.children.get(key) : undefined;
  return node;
}

/** Gives each group that extends another the children it doesn't declare itself. */
function applyExtends(root: Group, base: Group | undefined) {
  const done = new Set<Group>();
  const visit = (group: Group, trail: Group[]) => {
    if (done.has(group)) return;
    if (trail.includes(group)) throw new Error(`${at(group)}: $extends goes around in a circle.`);
    if (group.extends) {
      const target = find(root, group.extends);
      if (target?.kind === 'group') {
        visit(target, [...trail, group]);
        inherit(group, target);
      } else if (!base || find(base, group.extends)?.kind !== 'group') {
        throw new Error(`${at(group)}: $extends names {${group.extends}}, which is not a group.`);
      }
      // A group in the base set already gave its children to the base theme.
    }
    for (const child of group.children.values()) {
      if (child.kind === 'group') visit(child, [...trail, group]);
    }
    done.add(group);
  };
  const inherit = (into: Group, from: Group) => {
    for (const [key, node] of from.children) {
      const own = into.children.get(key);
      if (!own) {
        into.children.set(key, node.kind === 'token' ? node : copy(node));
      } else if (own.kind === 'group' && node.kind === 'group') inherit(own, node);
    }
  };
  const copy = (group: Group): Group => {
    const made: Group = { ...group, children: new Map() };
    inherit(made, group);
    return made;
  };
  visit(root, []);
}

function flatten(group: Group, path: string[] = []): Entry[] {
  return [...group.children].flatMap(([key, node]) =>
    node.kind === 'token' ? [{ path: [...path, key], token: node }] : flatten(node, [...path, key]),
  );
}

/** Follows a JSON pointer such as `#/color/brand/$value/components/0`. */
function pointer(document: unknown, ref: string, where: string): unknown {
  let node = document;
  for (const part of ref.slice(2).split('/')) {
    const key = part.replace(/~1/g, '/').replace(/~0/g, '~');
    node = Array.isArray(node) ? node[Number(key)] : isObject(node) ? node[key] : undefined;
  }
  if (node === undefined) throw new Error(`${where}: $ref ${ref} points at nothing.`);
  return node;
}

/**
 * Reads design tokens from JSON, grouped by theme: the DTCG format (`$value`) or
 * Style Dictionary's older one (`value`).
 *
 * What comes out is what a CSS build would have written, with each alias a `var()`
 * of the name Style Dictionary would give it. So the rules, and any CSS read
 * alongside, see one set of custom properties and nothing needs building first.
 *
 * Neither format says how a theme is stored, so the config does: `tokens` for a
 * theme kept in its own files, `valueAt` for one kept on each token.
 */
export function loadTokenLayers(
  files: string[],
  themes: ThemeConfig[],
  prefix?: string,
): ThemeLayers {
  const [base, ...others] = themes;
  const layers: ThemeLayers = new Map(themes.map((theme) => [theme.name, new Map()]));
  if (!base) return layers;

  const baseRoot = readSet([...files, ...(base.tokens ?? [])]);
  applyExtends(baseRoot, undefined);
  const baseEntries = flatten(baseRoot);
  const baseNames = new Map<string, string>();

  const index = (entries: Entry[], names: Map<string, string>) => {
    const taken = new Map<string, Entry>();
    for (const entry of entries) {
      const name = cssName(entry.path, prefix);
      const other = taken.get(name);
      if (other) {
        throw new Error(
          `${at(entry.token)}: ${entry.path.join('.')} and ${other.path.join('.')} ` +
            `(${at(other.token)}) are both ${name}.`,
        );
      }
      taken.set(name, entry);
      names.set(entry.path.join('.'), name);
    }
  };
  index(baseEntries, baseNames);

  const declare = (theme: string, entry: Entry, value: unknown, names: Map<string, string>) => {
    const { token } = entry;
    const where = `${at(token)} (${entry.path.join('.')})`;
    const nameOf = (path: string) => names.get(path) ?? baseNames.get(path);

    const css = (part: unknown, depth = 0): string => {
      if (depth > 20) throw new Error(`${where}: its $ref goes around in a circle.`);
      if (typeof part === 'string') {
        return part.replace(/\{([^{}]+)\}/g, (_, inner: string) => {
          const path = inner.trim();
          const name = nameOf(path) ?? nameOf(path.replace(/\.\$?value$/, ''));
          if (!name) throw new Error(`${where}: {${path}} is not a token in the files listed.`);
          return `var(${name})`;
        });
      }
      if (Array.isArray(part)) return part.map((item) => css(item, depth)).join(', ');
      if (!isObject(part)) return part === null || part === undefined ? '' : String(part);
      if (typeof part.$ref === 'string') {
        if (!part.$ref.startsWith('#/')) {
          throw new Error(`${where}: $ref ${part.$ref} is in another file, which isn't supported yet.`);
        }
        const path = part.$ref
          .slice(2)
          .replace(/\/\$value$/, '')
          .split('/')
          .map((key) => key.replace(/~1/g, '/').replace(/~0/g, '~'))
          .join('.');
        const name = nameOf(path);
        return name ? `var(${name})` : css(pointer(token.document, part.$ref, where), depth + 1);
      }
      if (isColorObject(part)) {
        const literal = (item: unknown): unknown =>
          isObject(item) && typeof item.$ref === 'string' && item.$ref.startsWith('#/')
            ? pointer(token.document, item.$ref, where)
            : item;
        return cssColor({
          colorSpace: part.colorSpace,
          components: part.components.map(literal),
          alpha: literal(part.alpha),
        });
      }
      if ('value' in part && 'unit' in part) return `${css(part.value, depth)}${css(part.unit, depth)}`;
      return Object.values(part)
        .map((item) => css(item, depth))
        .join(' ');
    };

    const declaration: Declaration = {
      name: cssName(entry.path, prefix),
      value: css(value),
      file: token.file,
      line: token.line,
    };
    layers.get(theme)!.set(declaration.name, declaration);
  };

  for (const entry of baseEntries) declare(base.name, entry, entry.token.value, baseNames);

  for (const theme of others) {
    if (theme.valueAt !== undefined) {
      const keys = [theme.valueAt].flat();
      for (const entry of baseEntries) {
        let value: unknown = entry.token.raw;
        for (const key of keys) value = isObject(value) ? value[key] : undefined;
        if (value !== undefined) declare(theme.name, entry, value, baseNames);
      }
    }
    if (theme.tokens?.length) {
      const root = readSet(theme.tokens);
      applyExtends(root, baseRoot);
      const entries = flatten(root);
      const names = new Map<string, string>();
      index(entries, names);
      for (const entry of entries) declare(theme.name, entry, entry.token.value, names);
    }
  }

  // Every reference was found above, so one that still can't resolve is a cycle.
  const resolver = new ThemeResolver(layers, base.name);
  for (const theme of themes) {
    for (const name of new Set([...layers.get(base.name)!.keys(), ...layers.get(theme.name)!.keys()])) {
      const [looped] = resolver.resolve(name, theme.name).unresolved;
      if (!looped) continue;
      const declaration = resolver.declaration(looped, theme.name)!;
      throw new Error(`${at(declaration)}: ${looped} refers back to itself in the ${theme.name} theme.`);
    }
  }
  return layers;
}
