import { relative, sep } from 'node:path';
import { isAllowed } from '../allow.js';
import { isThemeableColor } from '../color.js';
import { ROOT, type ThemeLayers } from '../css-vars.js';
import { ThemeResolver } from '../resolve.js';
import type { Styles } from '../styles.js';
import { themesIn } from '../themes.js';
import type { Finding, OffplumbConfig } from '../types.js';

export const INVALID_COLOR = 'invalid-color';

const COLOR_PROPERTY = /^(?:color|background-color|border(?:-\w+)*-color|outline-color|fill|stroke|caret-color|accent-color|text-decoration-color)$/;

/** Flags a color the browser throws away: `757575` without its `#`, or a fourth number without its slash. */
export function checkInvalidColors(styles: Styles, layers: ThemeLayers, config: OffplumbConfig): Finding[] {
  const resolver = new ThemeResolver(layers, config.themes[0]!.name);
  const { isThemed } = themesIn(config);
  const found: { declaration: Styles['declarations'][number]; written: string; message: string; suggestion?: string }[] = [];
  for (const declaration of [...styles.declarations, ...styles.alongside]) {
    const { property, value } = declaration;
    const bare = value.match(/^([\da-f]{6}|[\da-f]{8})$/i)?.[1];
    if (COLOR_PROPERTY.test(property) && bare && /\d/.test(bare)) {
      found.push({ declaration, written: bare, suggestion: `#${bare}`, message: `${property} is ${bare}, which isn't a color without its #, so the browser ignores it. Write #${bare}.` });
    }
    const quoted = value.match(/^(['"])([a-z]+)\1$/i);
    if (COLOR_PROPERTY.test(property) && quoted) {
      found.push({ declaration, written: value, suggestion: quoted[2], message: `${property} is ${value}, which is text and not a color, so the browser ignores it. Write ${quoted[2]} without quotes.` });
    }
    const slashed = value.match(/(#[\da-f]{3,8})\s*\/\s*[\d.]+%?(?=\s*[,)]|$)/i);
    if (slashed && (COLOR_PROPERTY.test(property) || property.startsWith('--'))) {
      found.push({ declaration, written: slashed[0], message: `${property} has ${slashed[0]}, which isn't a color: opacity can't follow a hex with a slash, so the browser ignores it. Write it in rgb(), or add the opacity to the hex.` });
    }
    const inner = value.match(/\b(?:rgb|hsl)a?\(\s*var\(\s*(--[\w-]+)\s*\)/i);
    const color = inner && resolver.declaration(inner[1]!, config.themes[0]!.name) && resolver.resolve(inner[1]!, config.themes[0]!.name).value;
    // A component may set the token to its channels for itself.
    const isLocal = inner && styles.declarations.some((each) => each.property === inner[1] && !each.selectors.some((selector) => ROOT.test(selector)));
    if (inner && color && !isLocal && isThemeableColor(color)) {
      found.push({ declaration, written: value, message: `${property} puts ${inner[1]} inside ${inner[0].match(/^\w+/)![0]}(), which takes numbers, and it is ${color}, so the browser ignores it. Use color-mix(), or a token with the channels.` });
    }
    const bar = property === 'scrollbar-color' && value.match(/^var\(\s*(--[\w-]*track[\w-]*).*?\)\s+var\(\s*(--[\w-]*thumb[\w-]*)/i);
    if (bar) {
      found.push({ declaration, written: value, message: `scrollbar-color takes the thumb and then the track, and this gives it ${bar[1]} and then ${bar[2]}, so each has the other's color.` });
    }
    if (!COLOR_PROPERTY.test(property) && !/^(?:background|border|outline|box-shadow)|^--/.test(property)) continue;
    const call = value.match(/\b(?:rgb|hsl)a?\(\s*([^(),/]+)\)/i);
    const parts = call?.[1]!.trim().split(/\s+/);
    if (parts?.length === 4 && parts.every((part) => /^[-+.\d]+(?:deg|%|turn|rad)?$/.test(part))) {
      const right = `${call![0].slice(0, call![0].indexOf('(') + 1)}${parts.slice(0, 3).join(' ')} / ${parts[3]})`;
      found.push({ declaration, written: call![0], suggestion: right, message: `${property} has ${call![0]}, which isn't a color: opacity needs a slash before it, so the browser ignores it. Write ${right}.` });
    }
  }
  // A page that's always one scheme, where the themes are of two.
  const schemes = [...styles.declarations, ...styles.alongside].filter(({ property }) => property === 'color-scheme');
  const onPage = schemes.filter(({ selectors, context }) => context.length === 0 && selectors.some((selector) => /^(?::root|html|body)$/.test(selector.trim())));
  const isTwo = new Set(config.themes.map(({ name, scheme }) => scheme ?? (/dark/i.test(name) ? 'dark' : 'light'))).size > 1;
  if (isTwo && onPage.length === 1 && !schemes.some(isThemed) && schemes.length === 1 && /^(?:only )?(?:dark|light)$/.test(onPage[0]!.value)) {
    const [declaration] = onPage;
    found.push({
      declaration: declaration!,
      written: declaration!.value,
      message: `color-scheme is ${declaration!.value} in every theme, so scrollbars, form controls and light-dark() don't follow the others.`,
    });
  }

  const seen = new Set<string>();
  return found.flatMap(({ declaration, written, message, suggestion }): Finding[] => {
    const { property, file, line, endLine } = declaration;
    const key = `${file}:${line}:${property}`;
    const path = relative(config.root ?? process.cwd(), file).split(sep).join('/');
    if (seen.has(key) || /[\\/]node_modules[\\/]/.test(file)) return [];
    seen.add(key);
    if (isAllowed(config.allow ?? [], { rule: INVALID_COLOR, file: path, value: written })) return [];
    return [
      {
        rule: INVALID_COLOR,
        severity: property === 'color-scheme' ? 'warning' : 'error',
        property,
        value: written,
        message,
        file,
        line,
        endLine,
        values: {},
        chain: [],
        suggestions: suggestion ? [suggestion] : [],
        pairedWith: [],
        restated: [],
      },
    ];
  });
}
