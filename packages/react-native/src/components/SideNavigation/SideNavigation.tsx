import { sideNavigationWords, type SideNavigationProps as SharedSideNavigationProps } from '@squilp/core';
import { Linking, Pressable, Text as NativeText, View } from 'react-native';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';

export type SideNavigationProps = SharedSideNavigationProps;

// The app's main places in a column, for tablets and wide layouts (0122).
// Each place is a button; the current one is selected, with a filled icon.
export function SideNavigation({ items, value, label = sideNavigationWords.label }: SideNavigationProps) {
  const colors = useColors();
  return (
    <View aria-label={label} style={{ gap: theme.space.stack.xs }}>
      {items.map((item) => {
        const current = item.key === value;
        const color = current ? 'textOnAccentSubtle' : 'textDefault';
        return (
          <Pressable
            key={item.key}
            role="button"
            aria-selected={current}
            onPress={() => {
              if (item.onPress) item.onPress();
              else if (item.href !== undefined) void Linking.openURL(item.href);
            }}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: theme.space.inline.sm,
              minHeight: Math.max(theme.size.control.md, theme.size.target.min),
              paddingVertical: theme.space.inset.sm,
              paddingHorizontal: theme.space.inset.md,
              borderRadius: theme.radius.control,
              backgroundColor: current ? colors.backgroundAccentSubtle : pressed ? colors.backgroundSubtlePressed : undefined,
            })}
          >
            {item.icon && (
              <CurrentColorContext.Provider value={color}>
                <Icon name={item.icon} size="md" filled={current} />
              </CurrentColorContext.Provider>
            )}
            <NativeText style={[theme.text.label.md, { flex: 1, color: colors[color] }]}>{item.label}</NativeText>
          </Pressable>
        );
      })}
    </View>
  );
}
