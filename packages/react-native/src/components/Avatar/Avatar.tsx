import { avatarInitials, type AvatarProps as SharedAvatarProps } from '@squilp/core';
import { useEffect, useState } from 'react';
import { Image, Text as NativeText, View } from 'react-native';
import { useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';

export type AvatarProps = SharedAvatarProps;

// A person's or a team's picture (0112), or their initials when there is no
// image or it fails to load. Named by name, unless decorative.
export function Avatar({ name, src, size = 'md', shape = 'circle', decorative = false }: AvatarProps) {
  const colors = useColors();
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const length = theme.size.control[size];
  const box = {
    width: length,
    height: length,
    borderRadius: shape === 'circle' ? theme.radius.pill : theme.radius.control,
    overflow: 'hidden' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  };
  const label = decorative
    ? { accessible: false, importantForAccessibility: 'no-hide-descendants' as const, accessibilityElementsHidden: true }
    : { accessible: true, role: 'img' as const, 'aria-label': name };
  if (src && !failed) {
    return <Image {...label} testID="avatar" source={{ uri: src }} onError={() => setFailed(true)} style={[box, { backgroundColor: colors.backgroundSubtle }]} />;
  }
  return (
    <View {...label} testID="avatar" style={[box, { backgroundColor: colors.backgroundAccentSubtle }]}>
      <NativeText style={[theme.text.label[size], { color: colors.textOnAccentSubtle }]}>{avatarInitials(name)}</NativeText>
    </View>
  );
}
