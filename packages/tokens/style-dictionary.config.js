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

// Colors are OKLCH in the source and hex everywhere else.
function colorToHex(token) {
  return typeof token.$value === 'string' ? token.$value : token.$value.hex;
}

// Type sizes are rem on the web, so they follow the browser's text size.
const isTextSize = (token) => token.$type === 'dimension' && isTypeScale(token);
const toRem = ({ value }) => `${Number((value / 16).toFixed(4))}rem`;

// React Native takes one family name. The platform files set the native fonts.
const firstFamily = (value) => (Array.isArray(value) ? value[0] : value);

// Color primitives and font families stay in the source (0041). The type scale is
// built so the text styles can point at it. The styles become Tailwind classes and
// React Native objects, not variables of their own.
const isPrimitive = (token) =>
  (token.path[0] === 'color' || (token.path[0] === 'font' && token.path[1] === 'family')) &&
  !hasReference(token.original.$value);
const isBuilt = (token) => !isPrimitive(token) && !isTextStyle(token);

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
      'squilp/tailwind': (token) => isBuilt(token) || isTextStyle(token),
      'squilp/native': (token) => (isBuilt(token) && !isTypeScale(token)) || isTextStyle(token),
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
      'squilp/text/rem': {
        type: 'value',
        filter: isTextSize,
        transform: (token) => toRem(token.$value),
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
  ...['attribute/cti', 'name/kebab', 'time/seconds', 'html/icon', 'squilp/text/rem', 'size/rem', 'color/css'],
  ...['asset/url', 'fontFamily/css', 'cubicBezier/css', 'strokeStyle/css/shorthand', 'border/css/shorthand'],
  ...['transition/css/shorthand', 'shadow/css/shorthand'],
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
      files: [{ destination: 'tailwind.css', format: 'squilp/tailwind/theme', filter: 'squilp/tailwind' }],
    },
  },
};

export const nativeConfig = {
  ...base,
  platforms: {
    reactNative: {
      transforms: ['name/camel', 'squilp/dimension/number', 'squilp/color/hex', 'squilp/font-family/native'],
      files: [{ destination: 'tokens.json', format: 'json/nested', filter: 'squilp/native' }],
    },
  },
};
