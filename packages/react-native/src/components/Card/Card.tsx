import type { CardProps as SharedCardProps } from '@squilp/core';
import type { ReactNode } from 'react';
import { Linking, Pressable, View, type ViewStyle } from 'react-native';
import { useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';

export type CardProps = SharedCardProps<ReactNode>;

// A raised surface that groups content about one thing (0081). With href the
// whole card is one link, and with onPress alone one button. Without onPress,
// href opens with the system's handler, as Link's does.
export function Card({ children, media, href, onPress }: CardProps) {
  const colors = useColors();
  const look = (pressed: boolean): ViewStyle => ({
    overflow: 'hidden',
    borderWidth: theme.border.width.thin,
    borderColor: colors.borderDefault,
    borderRadius: theme.radius.container,
    backgroundColor: pressed ? colors.backgroundSubtlePressed : colors.backgroundRaised,
    boxShadow: theme.elevation.raised,
  });
  const body = (
    <>
      {media !== undefined && <View>{media}</View>}
      <View style={{ padding: theme.space.inset.lg }}>{children}</View>
    </>
  );
  if (href === undefined && !onPress) return <View style={look(false)}>{body}</View>;
  return (
    <Pressable
      role={href === undefined ? 'button' : 'link'}
      onPress={() => {
        if (onPress) onPress();
        else if (href !== undefined) void Linking.openURL(href);
      }}
      style={({ pressed }) => look(pressed)}
    >
      {body}
    </Pressable>
  );
}
