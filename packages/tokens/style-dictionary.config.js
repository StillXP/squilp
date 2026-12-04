import { checkNames, hasReference } from './names.js';
import { tailwindTheme } from './tailwind-format.js';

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

// Text sizes are rem on the web, so they follow the browser's text size.
const isTextSize = (token) => token.$type === 'dimension' && token.path[0] === 'text';
const toRem = ({ value }) => `${Number((value / 16).toFixed(4))}rem`;

// React Native takes one family name. The platform files set the native fonts.
const firstFamily = (value) => (Array.isArray(value) ? value[0] : value);

// A text style becomes one React Native style object, with the line height in px.
function textStyle(token) {
  const { fontFamily, fontSize, fontWeight, lineHeight, letterSpacing } = token.$value;
  // A referenced size has already become a number. One written in place has not.
  const number = (value) => (typeof value === 'number' ? value : value.value);
  return {
    fontFamily: firstFamily(fontFamily),
    fontSize: number(fontSize),
    fontWeight,
    lineHeight: Math.round(number(fontSize) * lineHeight),
    letterSpacing: number(letterSpacing),
  };
}

// Only semantic colors and text styles are built. Their primitives stay in the source.
const primitiveOnly = new Set(['color', 'font']);
const isBuilt = (token) => !primitiveOnly.has(token.path[0]) || hasReference(token.original.$value);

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
      'squilp/text/native': {
        type: 'value',
        transitive: true,
        filter: (token) => token.$type === 'typography',
        transform: textStyle,
      },
    },
  },
  // Without these, Style Dictionary reports a bad token but still exits 0.
  log: { warnings: 'error', verbosity: 'verbose', errors: { brokenReferences: 'throw' } },
};

// The web gets one variable per property of a text style.
const web = [
  ...['attribute/cti', 'name/kebab', 'time/seconds', 'html/icon', 'squilp/text/rem', 'size/rem', 'color/css'],
  ...['asset/url', 'fontFamily/css', 'cubicBezier/css', 'strokeStyle/css/shorthand', 'border/css/shorthand'],
  ...['transition/css/shorthand', 'shadow/css/shorthand'],
];
const expandText = { include: ['typography'] };

export const cssConfig = (selector, filter) => ({
  ...base,
  platforms: {
    css: {
      transforms: web,
      expand: expandText,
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
      expand: expandText,
      prefix: 'squilp',
      files: [{ destination: 'tailwind.css', format: 'squilp/tailwind/theme', filter: 'squilp/built' }],
    },
  },
};

export const nativeConfig = {
  ...base,
  platforms: {
    reactNative: {
      transforms: ['name/camel', 'squilp/dimension/number', 'squilp/color/hex', 'squilp/font-family/native', 'squilp/text/native'],
      files: [{ destination: 'tokens.json', format: 'json/nested', filter: 'squilp/built' }],
    },
  },
};
