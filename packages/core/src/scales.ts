import { kebab, matchesAny } from './match.js';
import type { ThemeResolver } from './resolve.js';
import type { ScaleName } from './types.js';

/** The names tokens of each scale usually go by. `scales` in the config replaces them. */
export const DEFAULT_SCALES: Record<ScaleName, string[]> = {
  space: ['--space-*', '--spacing-*'],
  radius: ['--radius-*', '--border-radius-*', '--rounded-*'],
  fontSize: ['--font-size-*'],
  iconSize: ['--size-icon-*', '--icon-size-*'],
  fontWeight: ['--font-weight-*'],
  lineHeight: ['--line-height-*', '--font-line-height-*', '--leading-*'],
  duration: ['--duration-*', '--motion-duration-*'],
  easing: ['--easing-*', '--ease-*', '--motion-easing-*'],
  shadow: ['--shadow-*', '--elevation-*'],
  zIndex: ['--z-index-*', '--z-*'],
};

/** What people call each scale. */
export const SCALE_LABEL: Record<ScaleName, string> = {
  space: 'spacing',
  radius: 'radius',
  fontSize: 'font size',
  iconSize: 'icon size',
  fontWeight: 'font weight',
  lineHeight: 'line height',
  duration: 'duration',
  easing: 'easing',
  shadow: 'shadow',
  zIndex: 'z-index',
};

const PROPERTIES: [RegExp, ScaleName[]][] = [
  [/^(?:scroll-)?(?:margin|padding)(?:-|$)/, ['space']],
  [/^(?:grid-)?(?:row-|column-)?gap$/, ['space']],
  [/^border(?:-\w+)*-radius$/, ['radius']],
  // Icons are usually drawn in em, so a font size is how one is sized.
  [/^font-size$/, ['fontSize', 'iconSize']],
  [/^font-weight$/, ['fontWeight']],
  [/^line-height$/, ['lineHeight']],
  [/^(?:transition|animation)$/, ['duration', 'easing']],
  [/^(?:transition|animation)-(?:duration|delay)$/, ['duration']],
  [/^(?:transition|animation)-timing-function$/, ['easing']],
  [/^box-shadow$/, ['shadow']],
  [/^z-index$/, ['zIndex']],
];

/** The scales a property takes its values from, or none if it isn't one the rules know. */
export function scalesOf(property: string): ScaleName[] {
  return PROPERTIES.find(([pattern]) => pattern.test(property))?.[1] ?? [];
}

const OWN: [RegExp, ScaleName[]][] = [
  [/-(?:padding|margin|gap)(?:-(?:x|y|block|inline|top|right|bottom|left|start|end))*$/, ['space']],
  [/-(?:border-)?radius$/, ['radius']],
  [/-font-size$/, ['fontSize']],
  [/-font-weight$/, ['fontWeight']],
  [/-line-height$/, ['lineHeight']],
  [/-z-index$/, ['zIndex']],
];

/** The scales a component's own variable takes its value from, going by the end of its name. */
export function scalesOfOwn(name: string): ScaleName[] {
  return OWN.find(([pattern]) => pattern.test(kebab(name)))?.[1] ?? [];
}

export interface Measure {
  kind: 'length' | 'time' | 'number';
  /** Pixels, milliseconds, or the number itself. */
  amount: number;
}

/** The `--wa-` that most of the names start with, or nothing. */
export function commonPrefix(names: string[]): string {
  const counts = new Map<string, number>();
  for (const name of names) {
    const first = name.match(/^--[a-z\d]+-/i)?.[0];
    if (first) counts.set(first, (counts.get(first) ?? 0) + 1);
  }
  const [prefix, count] = [...counts].sort((a, b) => b[1] - a[1])[0] ?? ['', 0];
  return count > names.length / 2 ? prefix : '';
}

/** Reads `8px`, `0.5rem`, `120ms`, `.2s` or `1.5`. Relative units have no fixed size, so none. */
export function measure(value: string, rem = 16): Measure | undefined {
  // A size times a setting, as in `calc(1 * 0.5rem)`.
  const product = value.trim().match(/^calc\(\s*([\d.]+)(px|rem|ms|s)?\s*\*\s*([\d.]+)(px|rem|ms|s)?\s*\)$/i);
  if (product) {
    const [, one, unitOfOne, two, unitOfTwo] = product;
    const size = !unitOfOne || !unitOfTwo ? measure(`1${unitOfOne ?? unitOfTwo ?? ''}`, rem) : undefined;
    return size && { ...size, amount: size.amount * parseFloat(one!) * parseFloat(two!) };
  }
  const match = value.trim().match(/^([-+]?(?:\d+\.?\d*|\.\d+))(px|rem|ms|s)?$/i);
  if (!match) return undefined;
  const amount = parseFloat(match[1]!);
  switch (match[2]?.toLowerCase()) {
    case 'px':
      return { kind: 'length', amount };
    case 'rem':
      return { kind: 'length', amount: amount * rem };
    case 'ms':
      return { kind: 'time', amount };
    case 's':
      return { kind: 'time', amount: amount * 1000 };
    default:
      return { kind: 'number', amount };
  }
}

const plain = (value: string) =>
  value.toLowerCase().replace(/\s+/g, ' ').replace(/\s*,\s*/g, ',').replace(/\(\s+|\s+\)/g, (edge) => edge.trim()).replace(/(^|[^\d.])0+(?=\.\d)/g, '$1').trim();

export interface ScaleToken {
  name: string;
  value: string;
  measure?: Measure;
}

/** The tokens on each scale, by the names the config or the defaults give it. */
export class Scales {
  private readonly tokens = new Map<ScaleName, ScaleToken[]>();
  private readonly patterns: Record<ScaleName, string[]>;
  private readonly members = new Map<ScaleName, (name: string) => boolean>();

  constructor(
    names: Iterable<string>,
    resolver: ThemeResolver,
    baseTheme: string,
    private readonly configured: Partial<Record<ScaleName, string[]>> = {},
    private readonly rem = 16,
  ) {
    this.patterns = { ...DEFAULT_SCALES, ...configured };
    const all = [...names];
    const prefix = commonPrefix(all);
    // A number another token multiplies by a length is a length of its own: Infima's `--ifm-leading-desktop` is
    // `calc(var(--ifm-leading-desktop) * 1rem)` of space, and a line height matched to it was wrong twice on
    // projects it hadn't seen (accuracy/README.md).
    const multipliers = new Set<string>();
    const TIMES_LENGTH = /var\((--[\w-]+)\)\s*\*\s*[\d.]+(?:rem|em|px)\b|[\d.]+(?:rem|em|px)\s*\*\s*var\((--[\w-]+)\)/g;
    for (const name of all) {
      for (const match of resolver.declaration(name, baseTheme)?.value.matchAll(TIMES_LENGTH) ?? []) {
        multipliers.add((match[1] ?? match[2])!);
      }
    }
    for (const [scale, patterns] of Object.entries(this.patterns) as [ScaleName, string[]][]) {
      const isOn = (name: string) => matchesAny(name, patterns);
      const isOnKebab = (name: string) => !/-trim(?:-|$)/.test(name) && isOn(kebab(name));
      // `--wa-space-s` is on the space scale when every token starts with `--wa-`, unless
      // the config said which tokens are, or something goes by the plain name.
      const isOnWithout = (name: string) => isOnKebab(name.replace(prefix, '--'));
      const byName = configured[scale]
        ? isOn
        : !prefix || all.some(isOnKebab)
          ? isOnKebab
          : isOnWithout;
      const member =
        scale === 'lineHeight' && !configured[scale] ? (name: string) => byName(name) && !multipliers.has(name) : byName;
      this.members.set(scale, member);
      const tokens = all
        .filter(member)
        .map((name) => {
          const { value } = resolver.resolve(name, baseTheme);
          return { name, value, measure: measure(value, rem) };
        });
      this.tokens.set(scale, tokens);
    }
  }

  on(scale: ScaleName): ScaleToken[] {
    return this.tokens.get(scale) ?? [];
  }

  /** One size isn't a scale, unless the config says it is: what it's for isn't everything that size. */
  isScale(scale: ScaleName): boolean {
    // Nothing else comes to the same curve or shadow by chance.
    if (scale === 'easing' || scale === 'shadow') return this.on(scale).length > 0;
    return new Set(this.on(scale).map(({ value }) => plain(value))).size >= (this.configured[scale] ? 1 : 2);
  }

  /** The name patterns of every scale. */
  all(): Record<ScaleName, string[]> {
    return this.patterns;
  }

  /** The scales a token is on. */
  of(name: string): ScaleName[] {
    return (Object.keys(this.patterns) as ScaleName[]).filter((scale) => this.members.get(scale)!(name));
  }

  /** The tokens with exactly this value, ignoring a minus sign. */
  matching(scale: ScaleName, value: string): ScaleToken[] {
    const wanted = measure(value, this.rem);
    return this.on(scale).filter((token) => {
      if (!wanted || !token.measure) return plain(token.value) === plain(value);
      return (
        token.measure.kind === wanted.kind &&
        Math.abs(token.measure.amount - Math.abs(wanted.amount)) < 0.005
      );
    });
  }

  /** The token this is within a hair of. */
  almost(scale: ScaleName, value: string): ScaleToken | undefined {
    const wanted = measure(value, this.rem);
    const token = this.nearest(scale, value);
    if (!wanted || !token) return undefined;
    const off = Math.abs(token.measure!.amount - Math.abs(wanted.amount));
    const round = scale === 'radius' && wanted.amount >= 100 && token.measure!.amount >= 100;
    return off >= 0.005 && (round || off <= token.measure!.amount * 0.03) ? token : undefined;
  }

  /** The token whose size is closest, other than none at all. */
  nearest(scale: ScaleName, value: string): ScaleToken | undefined {
    const wanted = measure(value, this.rem);
    if (!wanted) return undefined;
    // A radius this big only means round ends, whichever big number it is.
    const round = scale === 'radius' && wanted.amount >= 100;
    const distance = (token: ScaleToken) =>
      round ? -token.measure!.amount : Math.abs(token.measure!.amount - Math.abs(wanted.amount));
    return this.on(scale)
      .filter((token) => token.measure?.kind === wanted.kind && token.measure.amount !== 0)
      .sort((a, b) => distance(a) - distance(b))[0];
  }
}
