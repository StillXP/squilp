import { linkExternalHint, type LinkProps as SharedLinkProps } from '@squilp/core';
import { useState } from 'react';
import { Linking, Pressable, Text as NativeText } from 'react-native';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { theme, type ColorRole } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';

export type LinkProps = SharedLinkProps;

// A link (0080). Inline and subtle links are Text nested in a Text, so they
// wrap with the sentence and take its style; a standalone link is a row of its
// own that reaches size.target.min. Without onPress, href opens with the
// system's handler: the browser for a web address.
export function Link({ children, href, variant = 'inline', external = false, onPress }: LinkProps) {
  const colors = useColors();
  const [pressed, setPressed] = useState(false);
  const role: ColorRole = variant === 'subtle' && !pressed ? 'textMuted' : 'textAccent';
  const follow = () => {
    if (onPress) onPress();
    else void Linking.openURL(href);
  };
  const shared = {
    role: 'link' as const,
    accessibilityHint: external ? linkExternalHint : undefined,
    onPress: follow,
    onPressIn: () => setPressed(true),
    onPressOut: () => setPressed(false),
  };
  const background = pressed ? colors.backgroundAccentSubtle : undefined;
  const icon = external ? 'external' : variant === 'standalone' ? 'next' : undefined;
  const glyph = icon && (
    <CurrentColorContext.Provider value={role}>
      <Icon name={icon} size="sm" />
    </CurrentColorContext.Provider>
  );

  if (variant === 'standalone') {
    return (
      <Pressable
        {...shared}
        aria-label={children}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          gap: theme.space.inline.xs,
          minHeight: theme.size.target.min,
          borderRadius: theme.radius.control,
          backgroundColor: background,
        }}
      >
        <NativeText style={[theme.text.label.md, { color: colors[role] }]}>{children}</NativeText>
        {glyph}
      </Pressable>
    );
  }
  return (
    <NativeText {...shared} style={{ color: colors[role], textDecorationLine: 'underline', backgroundColor: background }}>
      {children}
      {glyph && ' '}
      {glyph}
    </NativeText>
  );
}
