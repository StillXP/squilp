// The type scale: one token per value, which the text styles point at (0044).
// Font families are not part of it: they are per-platform primitives.
const scale = new Set(['font', 'line-height', 'letter-spacing']);
export const isTypeScale = (token) => scale.has(token.path[0]) && token.path[1] !== 'family';

// A text style is a group of five properties, such as text.body.sm.font-size.
export const styleProperties = ['font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing'];
export const isTextStyle = (token) => token.path[0] === 'text' && styleProperties.includes(token.path.at(-1));
