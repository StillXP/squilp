import { sideNavigationWords, type BottomNavigationProps as SharedBottomNavigationProps } from '@squilp/core';
import { Linking, Pressable, Text as NativeText, View } from 'react-native';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';

export type BottomNavigationProps = SharedBottomNavigationProps;

// The app's main places along the bottom of a phone screen (0123): a tab bar
// of equal places, each an icon over a label. The current place is
// color.text.accent with its filled icon; the others are color.text.muted.
// It does not pad for the home indicator: the app's safe area does.
export function BottomNavigation({ items, value, label = sideNavigationWords.label }: BottomNavigationProps) {
  const colors = useColors();
  return (
    <View
      role="tablist"
      aria-label={label}
      style={{
        flexDirection: 'row',
        borderTopWidth: theme.border.width.thin,
        borderTopColor: colors.borderDefault,
        backgroundColor: colors.backgroundPage,
      }}
    >
      {items.map((item) => {
        const current = item.key === value;
        const color = current ? 'textAccent' : 'textMuted';
        return (
          <Pressable
            key={item.key}
            role="tab"
            aria-label={item.label}
            aria-selected={current}
            onPress={() => {
              if (item.onPress) item.onPress();
              else if (item.href !== undefined) void Linking.openURL(item.href);
            }}
            style={({ pressed }) => ({
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              gap: theme.space.stack.xs,
              minHeight: theme.size.target.min,
              paddingVertical: theme.space.inset.sm,
              backgroundColor: pressed ? colors.backgroundSubtlePressed : undefined,
            })}
          >
            <CurrentColorContext.Provider value={color}>
              <Icon name={item.icon} size="md" filled={current} />
            </CurrentColorContext.Provider>
            <NativeText numberOfLines={1} style={[theme.text.label.sm, { color: colors[color] }]}>
              {item.label}
            </NativeText>
          </Pressable>
        );
      })}
    </View>
  );
}
