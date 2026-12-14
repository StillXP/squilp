import { checkNames, hasReference } from './names.js';
import { tailwindTheme } from './tailwind-format.js';
import { isTextStyle, isTypeScale } from './text.js';

// React Native takes plain numbers, so a 4 px dimension becomes 4.
// Only px exists on React Native; any other unit is a mistake in the token.
function dimensionToNumber(token) {
  const { value, unit } = token.$value;
  if (unit !== 'px') {
    throw new Error(`${token.path.join('.')}: "${unit}" has no React Native equivalent`);
  }
  return value;
}

// Colors are OKLCH in the source and hex everywhere else. A color with an
// alpha, such as a scrim's shade (0109), becomes rgba, which React Native reads too.
function colorToHex(token) {
  if (typeof token.$value === 'string') return token.$value;
  const { hex, components, alpha } = token.$value;
  if (alpha === undefined) return hex;
  const [r, g, b] = components.map((channel) => Math.round(channel * 255));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Type, spacing, sizes and layout are rem on the web, so they follow the browser's
// text size. Radius and border widths stay px.
const remGroups = ['space', 'size', 'breakpoint', 'size-class', 'layout'];
const isRem = (token) => token.$type === 'dimension' && (isTypeScale(token) || remGroups.includes(token.path[0]));
const toRem = ({ value }) => `${Number((value / 16).toFixed(4))}rem`;

// React Native 0.76 and later read a CSS box-shadow string on both platforms.
function shadowToCss(token) {
  const { color, offsetX, offsetY, blur, spread } = token.$value;
  const [r, g, b] = color.components.map((channel) => Math.round(channel * 255));
  const length = ({ value, unit }) => `${value}${unit}`;
  return `${[offsetX, offsetY, blur, spread].map(length).join(' ')} rgba(${r}, ${g}, ${b}, ${color.alpha ?? 1})`;
}

// React Native's Animated and Reanimated take durations in ms.
function durationToMs(token) {
  const { value, unit } = token.$value;
  if (unit === 'ms') return value;
  if (unit === 's') return value * 1000;
  throw new Error(`${token.path.join('.')}: "${unit}" is not a duration unit`);
}

// React Native takes one family name. The platform files set the native fonts.
const firstFamily = (value) => (Array.isArray(value) ? value[0] : value);

// Color primitives and font families stay in the source (0041). The type scale is
// built, for the text styles and for apps that combine it themselves (0045). The
// styles become Tailwind classes and React Native objects, not variables of their own.
// The per-platform minimum targets stay too: size.target.min carries the one that applies.
// So does the radius scale, whose sm to xl differ from Tailwind's own rounded-sm to rounded-xl.
const unbuiltGroups = [['color'], ['font', 'family'], ['size', 'target'], ['radius']];
const isPrimitive = (token) =>
  unbuiltGroups.some((group) => group.every((part, index) => token.path[index] === part)) &&
  !hasReference(token.original.$value);
export const isBuilt = (token) => !isPrimitive(token) && !isTextStyle(token);

const base = {
  preprocessors: ['squilp/names'],
  hooks: {
    preprocessors: {
      'squilp/names': checkNames,
    },
    formats: {
      'squilp/tailwind/theme': tailwindTheme,
    },
    filters: {
      'squilp/built': isBuilt,
      'squilp/mode': (token) => token.isSource && isBuilt(token),
      'squilp/with-styles': (token) => isBuilt(token) || isTextStyle(token),
    },
    transforms: {
      'squilp/dimension/number': {
        type: 'value',
        filter: (token) => token.$type === 'dimension',
        transform: dimensionToNumber,
      },
      'squilp/color/hex': {
        type: 'value',
        transitive: true,
        filter: (token) => token.$type === 'color',
        transform: colorToHex,
      },
      'squilp/dimension/rem': {
        type: 'value',
        filter: isRem,
        transform: (token) => toRem(token.$value),
      },
      'squilp/shadow/css': {
        type: 'value',
        filter: (token) => token.$type === 'shadow',
        transform: shadowToCss,
      },
      'squilp/duration/ms': {
        type: 'value',
        filter: (token) => token.$type === 'duration',
        transform: durationToMs,
      },
      'squilp/font-family/native': {
        type: 'value',
        transitive: true,
        filter: (token) => token.$type === 'fontFamily',
        transform: (token) => firstFamily(token.$value),
      },
    },
  },
  // Without these, Style Dictionary reports a bad token but still exits 0.
  log: { warnings: 'error', verbosity: 'verbose', errors: { brokenReferences: 'throw' } },
};

const web = [
  ...['attribute/cti', 'name/kebab', 'time/seconds', 'html/icon', 'squilp/dimension/rem', 'size/rem', 'color/css'],
  ...['asset/url', 'fontFamily/css', 'cubicBezier/css', 'strokeStyle/css/shorthand', 'border/css/shorthand'],
  ...['transition/css/shorthand', 'squilp/shadow/css'],
];

export const cssConfig = (selector, filter) => ({
  ...base,
  platforms: {
    css: {
      transforms: web,
      prefix: 'squilp',
      files: [{ destination: 'tokens.css', format: 'css/variables', filter, options: { selector, showFileHeader: false } }],
    },
  },
});

export const tailwindConfig = {
  ...base,
  platforms: {
    tailwind: {
      transforms: web,
      prefix: 'squilp',
      files: [{ destination: 'tailwind.css', format: 'squilp/tailwind/theme', filter: 'squilp/with-styles' }],
    },
  },
};

export const nativeConfig = {
  ...base,
  platforms: {
    reactNative: {
      transforms: [
        ...['name/camel', 'squilp/dimension/number', 'squilp/color/hex', 'squilp/font-family/native'],
        ...['squilp/shadow/css', 'squilp/duration/ms'],
      ],
      files: [{ destination: 'tokens.json', format: 'json/nested', filter: 'squilp/with-styles' }],
    },
  },
};
