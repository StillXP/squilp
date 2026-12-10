import type { TextProps as SharedTextProps, TextVariant } from '@squilp/core';
import type { ReactNode } from 'react';
import { Text as NativeText } from 'react-native';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { textRoles, theme } from '../../internal/theme.js';

// as is the web's alone (decision record 0068).
export type TextProps = Omit<SharedTextProps<ReactNode>, 'as'>;

const textStyles = {
  'body-lg': theme.text.body.lg,
  'body-md': theme.text.body.md,
  'body-sm': theme.text.body.sm,
  'label-lg': theme.text.label.lg,
  'label-md': theme.text.label.md,
  'label-sm': theme.text.label.sm,
  caption: theme.text.caption,
  overline: theme.text.overline,
  code: theme.text.code,
} satisfies Record<TextVariant, object>;

// Body, label, caption, overline and code text (decision record 0068). It
// scales with the system text size; nothing turns font scaling off.
export function Text({ children, variant = 'body-md', color = 'default' }: TextProps) {
  const colors = useColors();
  const role = textRoles[color];
  return (
    <CurrentColorContext.Provider value={role}>
      <NativeText style={[textStyles[variant], { color: colors[role] }]}>{children}</NativeText>
    </CurrentColorContext.Provider>
  );
}
