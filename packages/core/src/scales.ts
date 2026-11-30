import { matchesAny } from './match.js';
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

export interface Measure {
  kind: 'length' | 'time' | 'number';
  /** Pixels, milliseconds, or the number itself. */
  amount: number;
}

/** Reads `8px`, `0.5rem`, `120ms`, `.2s` or `1.5`. Relative units have no fixed size, so none. */
export function measure(value: string, rem = 16): Measure | undefined {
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

const plain = (value: string) => value.toLowerCase().replace(/\s+/g, ' ').replace(/\s*,\s*/g, ',').trim();

export interface ScaleToken {
  name: string;
  value: string;
  measure?: Measure;
}

/** The tokens on each scale, by the names the config or the defaults give it. */
export class Scales {
  private readonly tokens = new Map<ScaleName, ScaleToken[]>();
  private readonly patterns: Record<ScaleName, string[]>;

  constructor(
    names: Iterable<string>,
    resolver: ThemeResolver,
    baseTheme: string,
    configured: Partial<Record<ScaleName, string[]>> = {},
    private readonly rem = 16,
  ) {
    this.patterns = { ...DEFAULT_SCALES, ...configured };
    const all = [...names];
    for (const [scale, patterns] of Object.entries(this.patterns) as [ScaleName, string[]][]) {
      const tokens = all
        .filter((name) => matchesAny(name, patterns))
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

  /** The name patterns of every scale. */
  all(): Record<ScaleName, string[]> {
    return this.patterns;
  }

  /** The scales a token is on. */
  of(name: string): ScaleName[] {
    return (Object.keys(this.patterns) as ScaleName[]).filter((scale) =>
      matchesAny(name, this.patterns[scale]),
    );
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
