import type { TabsProps as SharedTabsProps } from '@squilp/core';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, Text as NativeText, View } from 'react-native';
import { useControllableState } from '../../hooks/useControllableState.js';
import { useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';

export type TabsProps = SharedTabsProps<ReactNode>;

// Views of one place, one at a time (0117): a row of tabs, each with the tab
// role and its selected state, over the selected tab's content. The row
// scrolls sideways when the tabs do not fit, unless fitted.
export function Tabs({ items, value, defaultValue, onValueChange, label, fitted = false }: TabsProps) {
  const colors = useColors();
  const enabled = items.filter((item) => !item.disabled);
  const [selected, setSelected] = useControllableState({ value, defaultValue: defaultValue ?? enabled[0]?.value ?? '', onChange: onValueChange });
  const tabs = items.map((item) => {
    const isSelected = item.value === selected;
    return (
      <Pressable
        key={item.value}
        role="tab"
        aria-selected={isSelected}
        aria-disabled={item.disabled}
        disabled={item.disabled}
        onPress={() => setSelected(item.value)}
        style={{
          flex: fitted ? 1 : undefined,
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: theme.size.target.min,
          paddingHorizontal: theme.space.inset.md,
          borderBottomWidth: theme.border.width.thick,
          borderColor: isSelected ? colors.borderAccent : 'transparent',
        }}
      >
        <NativeText style={[theme.text.label.md, { color: item.disabled ? colors.textDisabled : isSelected ? colors.textAccent : colors.textMuted }]}>{item.label}</NativeText>
      </Pressable>
    );
  });
  const current = items.find((item) => item.value === selected);
  return (
    <View style={{ alignSelf: 'stretch' }}>
      <View role="tablist" aria-label={label} style={{ borderBottomWidth: theme.border.width.thin, borderColor: colors.borderDefault }}>
        {fitted ? <View style={{ flexDirection: 'row' }}>{tabs}</View> : <ScrollView horizontal showsHorizontalScrollIndicator={false}>{tabs}</ScrollView>}
      </View>
      {current !== undefined && <View style={{ paddingTop: theme.space.stack.md }}>{current.content}</View>}
    </View>
  );
}
