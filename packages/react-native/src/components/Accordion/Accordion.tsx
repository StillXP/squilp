import type { AccordionProps as SharedAccordionProps } from '@squilp/core';
import type { ReactNode } from 'react';
import { Pressable, Text as NativeText, View } from 'react-native';
import { useControllableState } from '../../hooks/useControllableState.js';
import { useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';

export type AccordionProps = SharedAccordionProps<ReactNode>;

const none: string[] = [];

// Sections that open and close (0115): each title is a button that says
// whether it is expanded, with its content under it. Any number can be open.
// headingLevel is the web's: a native button cannot also be a header.
export function Accordion({ items, value, defaultValue = none, onValueChange }: AccordionProps) {
  const colors = useColors();
  const [open, setOpen] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const line = { borderColor: colors.borderDefault, borderBottomWidth: theme.border.width.thin };
  return (
    <View style={{ alignSelf: 'stretch', borderTopWidth: theme.border.width.thin, borderColor: colors.borderDefault }}>
      {items.map((item) => {
        const expanded = open.includes(item.value);
        return (
          <View key={item.value} style={line}>
            <Pressable
              role="button"
              aria-expanded={expanded}
              aria-disabled={item.disabled}
              disabled={item.disabled}
              onPress={() => setOpen(expanded ? open.filter((entry) => entry !== item.value) : [...open, item.value])}
              style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.space.inline.sm, minHeight: theme.size.target.min, paddingVertical: theme.space.inset.sm }}
            >
              <NativeText style={[theme.text.heading.xs, { flex: 1, color: item.disabled ? colors.textDisabled : colors.textDefault }]}>{item.title}</NativeText>
              <View style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}>
                <Icon name="expand" color="muted" />
              </View>
            </Pressable>
            {expanded && <View style={{ paddingBottom: theme.space.inset.md }}>{item.content}</View>}
          </View>
        );
      })}
    </View>
  );
}
