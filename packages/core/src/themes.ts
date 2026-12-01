import { canonical, normalize, ROOT, selectorsOf } from './css-vars.js';
import { isDark } from './scheme.js';
import type { StyleDeclaration } from './styles.js';
import type { OffplumbConfig } from './types.js';

/** A selector for what a thing is in one theme, going by its name. */
const NAMES_THEME =
  /(?:^|[\s.>+~(])(?:\.(?:[\w-]+-)?(dark|light)(?:-(?:mode|theme))?(?![\w-])|\[[\w-]+[~|^$*]?=\s*['"]?(dark|light)\b[^\]]*\])/i;

/** Tells which styles are about one theme, whichever way they say so. */
export function themesIn(config: OffplumbConfig) {
  const own = config.themes.map((theme) => ({
    theme,
    selectors: selectorsOf(theme).map(canonical).filter((selector) => !ROOT.test(selector)),
  }));
  const themed = [...new Set(own.flatMap(({ selectors }) => selectors))];
  /** `[data-theme`, where a theme is `[data-theme='dark']`: the rule is about one, whichever. */
  const attributes = [...new Set(themed.flatMap((selector) => selector.match(/\[[\w-]+/g) ?? []))];

  const isThemed = ({ context, within }: StyleDeclaration) =>
    context.some((rule) => /prefers-color-scheme|^mixin (?:where-)?(?:light|dark)\b/.test(rule)) ||
    within.some(
      (rule) =>
        NAMES_THEME.test(rule) ||
        themed.some((selector) => normalize(rule).includes(selector)) ||
        attributes.some((name) => rule.includes(name)),
    );

  /** The themes a declaration is for: all of them, some, or undefined where it can't be told. */
  const themesOf = (declaration: StyleDeclaration): string[] | undefined => {
    if (!isThemed(declaration)) return config.themes.map(({ name }) => name);
    const { context, within } = declaration;
    const named = own.filter(({ selectors }) =>
      selectors.some((selector) => within.some((rule) => normalize(rule).replace(/:not\([^()]*\)/g, '').includes(selector))),
    );
    if (named.length) return named.map(({ theme }) => theme.name);
    const schemes = [
      ...context.map((rule) => rule.match(/prefers-color-scheme:\s*(dark|light)/)?.[1] ?? rule.match(/^mixin (?:where-)?(light|dark)\b/)?.[1]),
      ...within.map((rule) => {
        const match = rule.replace(/:not\([^()]*\)/g, '').match(NAMES_THEME);
        return (match?.[1] ?? match?.[2])?.toLowerCase();
      }),
    ].filter((scheme) => scheme !== undefined);
    if (new Set(schemes).size !== 1) return undefined;
    return config.themes.filter((theme) => isDark(theme) === (schemes[0] === 'dark')).map(({ name }) => name);
  };

  /** Where colors aren't the theme's: on paper, or when the browser picks them. */
  const isElsewhere = ({ context }: StyleDeclaration) => context.some((rule) => /\bprint\b|forced-colors/.test(rule));

  /** A selector without the part that says which theme it's for. */
  const bareSelector = (rule: string) =>
    [...themed, ...attributes.map((name) => new RegExp(`\\${name}[^\\]]*\\]`, 'g'))]
      .reduce<string>((left, part) => left.replaceAll(part, ''), normalize(rule))
      .replace(new RegExp(NAMES_THEME, 'gi'), ' ')
      .replace(/:(?:where|is|not|host-context|global|deep)\(\s*\)/g, '')
      .replace(/(^|[\s,])(?::root|html|body|:host)(?=[\s,]|$)/g, '$1')
      .replace(/&/g, '')
      .replace(/\s+/g, ' ')
      .trim();

  /** Where a declaration is, leaving out which theme it's for, to find the one it's the same as. */
  const placeOf = ({ file, property, within }: StyleDeclaration) => {
    // A theme that sets `border-color` takes care of `border`.
    const [family = property] = property.match(/^(?:border|background|outline|text-decoration)(?!-radius|-width|-style)/) ?? [];
    return [file, family, ...within.map(bareSelector).filter(Boolean)].join(' | ');
  };

  const isThemeSelector = (selector: string) => themed.includes(canonical(selector));

  return { isThemed, isElsewhere, isThemeSelector, themesOf, bareSelector, placeOf };
}
