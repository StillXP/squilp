import type { DividerProps as SharedDividerProps } from '@squilp/core';
import { View } from 'react-native';
import { useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';

export type DividerProps = SharedDividerProps;

// A thin line between groups of content (0111). iOS and Android have no
// separator role, so screen readers pass over it whether decorative or not.
export function Divider({ orientation = 'horizontal' }: DividerProps) {
  const colors = useColors();
  const thin = theme.border.width.thin;
  return (
    <View
      testID="divider"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[
        { alignSelf: 'stretch', backgroundColor: colors.borderDefault },
        orientation === 'horizontal' ? { height: thin } : { width: thin, minHeight: theme.size.icon.md },
      ]}
    />
  );
}
