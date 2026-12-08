import tokens from '@squilp/tokens/react-native';
import { Platform, type TextStyle } from 'react-native';

// The React Native theme for this platform (0039), and the color modes it has.
export const theme = Platform.OS === 'ios' ? tokens.ios : tokens.android;

export type ColorMode = keyof typeof theme.color;

// The theme has no type declarations, so a text style's font weight reads as
// any number, where React Native's types want 100 to 900. The values are right.
export function textStyle(style: (typeof theme.text)['body']['md']): TextStyle {
  return style as TextStyle;
}
