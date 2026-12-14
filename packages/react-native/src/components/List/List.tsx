import type { ListItem, ListProps as SharedListProps } from '@squilp/core';
import type { ReactNode } from 'react';
import { Linking, Pressable, Text as NativeText, View, type ViewStyle } from 'react-native';
import { useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';

export type ListProps = SharedListProps<ReactNode>;

// Rows of one kind of thing, between lines (0116). A row with href is one link
// and a row with onPress alone one button, as on Card. For a long list that
// scrolls, put the rows in a FlatList; this List draws them all.
export function List({ items, label }: ListProps) {
  const colors = useColors();
  return (
    <View role="list" aria-label={label} style={{ alignSelf: 'stretch' }}>
      {items.map((item, index) => (
        <View key={item.key} role="listitem" style={index > 0 ? { borderTopWidth: theme.border.width.thin, borderColor: colors.borderDefault } : undefined}>
          <Row item={item} />
        </View>
      ))}
    </View>
  );
}

function Row({ item }: { item: ListItem<ReactNode> }) {
  const colors = useColors();
  const { title, description, leading, trailing, href, onPress, disabled } = item;
  const look = (pressed: boolean): ViewStyle => ({
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.inline.md,
    minHeight: theme.size.target.min,
    paddingVertical: theme.space.inset.sm,
    paddingHorizontal: theme.space.inset.md,
    backgroundColor: pressed ? colors.backgroundSubtlePressed : undefined,
  });
  const body = (
    <>
      {leading !== undefined && <View>{leading}</View>}
      <View style={{ flex: 1 }}>
        <NativeText style={[theme.text.label.md, { color: disabled ? colors.textDisabled : colors.textDefault }]}>{title}</NativeText>
        {description !== undefined && <NativeText style={[theme.text.body.sm, { color: disabled ? colors.textDisabled : colors.textMuted }]}>{description}</NativeText>}
      </View>
      {trailing !== undefined && <View>{trailing}</View>}
    </>
  );
  if (href === undefined && !onPress) return <View style={look(false)}>{body}</View>;
  return (
    <Pressable
      role={href === undefined || disabled ? 'button' : 'link'}
      disabled={disabled}
      aria-disabled={disabled}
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
