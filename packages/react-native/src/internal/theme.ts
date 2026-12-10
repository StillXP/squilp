import type { TextColor } from '@squilp/core';
import tokens from '@squilp/tokens/react-native';
import { Platform } from 'react-native';

// The React Native theme for this platform (0039), and the color modes it has.
export const theme = Platform.OS === 'ios' ? tokens.ios : tokens.android;

export type ColorMode = keyof typeof theme.color;
// Typed by role, not by one mode's values, which the declarations give as literals (0062).
export type Colors = Record<keyof (typeof theme.color)['light'], string>;
export type ColorRole = keyof Colors;

// The color.text token for each text color role.
export const textRoles = {
  default: 'textDefault',
  muted: 'textMuted',
  accent: 'textAccent',
  danger: 'textDanger',
  success: 'textSuccess',
  warning: 'textWarning',
  info: 'textInfo',
  live: 'textLive',
} as const satisfies Record<TextColor, ColorRole>;
