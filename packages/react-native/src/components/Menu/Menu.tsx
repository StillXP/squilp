import type { MenuProps as SharedMenuProps } from '@squilp/core';
import type { ReactNode } from 'react';
import { Linking, Pressable, Text as NativeText, View } from 'react-native';
import { useControllableState } from '../../hooks/useControllableState.js';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';
import { Popover } from '../Popover/Popover.js';

export type MenuProps = SharedMenuProps<ReactNode>;

// A list of actions that opens from a Button or Icon button (0118). It opens in
// Popover's panel, placed and closed as Popover's is, with a menu of menu items
// inside; choosing one closes it. The current page has a check and is selected (0143).
export function Menu({ trigger, label, items, open, defaultOpen = false, onOpenChange }: MenuProps) {
  const colors = useColors();
  const [isOpen, setOpen] = useControllableState({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  return (
    <Popover trigger={trigger} label={label} open={isOpen} onOpenChange={setOpen}>
      <View role="menu" aria-label={label} style={{ marginHorizontal: -theme.space.inset.md }}>
        {items.map((item) => {
          const color = item.disabled ? 'textDisabled' : item.danger ? 'textDanger' : 'textDefault';
          return (
            <Pressable
              key={item.key}
              role="menuitem"
              aria-disabled={item.disabled}
              aria-selected={item.current}
              disabled={item.disabled}
              onPress={() => {
                if (item.onPress) item.onPress();
                else if (item.href !== undefined) void Linking.openURL(item.href);
                setOpen(false);
              }}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.space.inline.sm,
                minHeight: theme.size.target.min,
                paddingVertical: theme.space.inset.sm,
                paddingHorizontal: theme.space.inset.md,
                backgroundColor: pressed ? colors.backgroundSubtlePressed : undefined,
              })}
            >
              {item.icon && (
                <CurrentColorContext.Provider value={color}>
                  <Icon name={item.icon} size="sm" />
                </CurrentColorContext.Provider>
              )}
              <NativeText style={[theme.text.label.md, { flex: 1, color: colors[color] }]}>{item.label}</NativeText>
              {item.current && (
                <CurrentColorContext.Provider value={color}>
                  <Icon name="confirm" size="sm" />
                </CurrentColorContext.Provider>
              )}
            </Pressable>
          );
        })}
      </View>
    </Popover>
  );
}
