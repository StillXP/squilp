import {
  sideNavigationPath,
  sideNavigationWords,
  type SideNavigationHeader,
  type SideNavigationItem,
  type SideNavigationProps as SharedSideNavigationProps,
} from '@squilp/core';
import { useState } from 'react';
import { Image, Linking, Pressable, Text as NativeText, View } from 'react-native';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';
import { Avatar } from '../Avatar/Avatar.js';
import { Icon } from '../Icon/Icon.js';

export type SideNavigationProps = SharedSideNavigationProps;

// The app's main places in a column, for tablets and wide layouts (0122).
// Each place is a button; the current one is selected, with a filled icon. A
// place with items opens and closes the places under it, up to three levels
// (0144); while a closed level hides the current place, the place that holds
// it is selected instead.
export function SideNavigation({ items, value, header, label = sideNavigationWords.label }: SideNavigationProps) {
  const path = sideNavigationPath(items, value);
  const [open, setOpen] = useState(path);
  // Moving to a place under other parents opens them, and leaves the rest as they are.
  const pathKey = JSON.stringify(path);
  const [shownPath, setShownPath] = useState(pathKey);
  if (shownPath !== pathKey) {
    setShownPath(pathKey);
    setOpen([...new Set([...open, ...path])]);
  }
  const marked = path.find((key) => !open.includes(key)) ?? value;
  const toggle = (key: string) => setOpen(open.includes(key) ? open.filter((entry) => entry !== key) : [...open, key]);
  const icons = items.some((item) => item.icon);
  return (
    <View aria-label={label}>
      {header && <Header {...header} />}
      <View style={{ gap: theme.space.stack.xs, padding: header ? theme.space.inset.sm : 0 }}>
        {items.map((item) => (
          <Place key={item.key} item={item} level={1} icons={icons} marked={marked} open={open} onToggle={toggle} />
        ))}
      </View>
    </View>
  );
}

function Header({ title, description, image, avatar }: SideNavigationHeader) {
  const colors = useColors();
  return (
    <View
      style={{
        gap: theme.space.stack.xs,
        paddingBottom: theme.space.stack.xs,
        borderBottomWidth: theme.border.width.thin,
        borderColor: colors.borderDefault,
      }}
    >
      {image && (
        <Image
          testID="side-navigation-image"
          source={{ uri: image }}
          resizeMode="cover"
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
          style={{ width: '100%', aspectRatio: 2, backgroundColor: colors.backgroundSubtle }}
        />
      )}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.space.inline.md,
          paddingVertical: theme.space.inset.sm,
          paddingHorizontal: theme.space.inset.md,
        }}
      >
        <Avatar name={title} src={avatar} shape="square" decorative />
        <View style={{ flex: 1, gap: theme.space.stack.xs }}>
          <NativeText style={[theme.text.label.lg, { color: colors.textDefault }]}>{title}</NativeText>
          {description && <NativeText style={[theme.text.caption, { color: colors.textMuted }]}>{description}</NativeText>}
        </View>
      </View>
    </View>
  );
}

interface PlaceProps {
  item: SideNavigationItem;
  level: 1 | 2 | 3;
  icons: boolean;
  marked?: string;
  open: string[];
  onToggle: (key: string) => void;
}

function Place({ item, level, icons, marked, open, onToggle }: PlaceProps) {
  const colors = useColors();
  const current = item.key === marked;
  const color = current ? 'textOnAccentSubtle' : 'textDefault';
  const parent = item.items !== undefined && item.items.length > 0;
  const expanded = parent && open.includes(item.key);
  // The second level lines up with the labels above it, past the icon.
  const pastIcon = icons && level > 1 ? theme.size.icon.md + theme.space.inline.sm - theme.space.inset.md : 0;
  return (
    <View>
      <Pressable
        role="button"
        aria-selected={current}
        aria-expanded={parent ? expanded : undefined}
        onPress={() => {
          if (parent) onToggle(item.key);
          else if (item.onPress) item.onPress();
          else if (item.href !== undefined) void Linking.openURL(item.href);
        }}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.space.inline.sm,
          minHeight: Math.max(theme.size.control.md, theme.size.target.min),
          paddingVertical: theme.space.inset.sm,
          paddingStart: level * theme.space.inset.md + pastIcon,
          paddingEnd: theme.space.inset.md,
          borderRadius: theme.radius.control,
          backgroundColor: current ? colors.backgroundAccentSubtle : pressed ? colors.backgroundSubtlePressed : undefined,
        })}
      >
        <CurrentColorContext.Provider value={color}>
          {item.icon && <Icon name={item.icon} size="md" filled={current} />}
          <NativeText style={[theme.text.label.md, { flex: 1, color: colors[color] }]}>{item.label}</NativeText>
          {parent && (
            <View style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}>
              <Icon name="expand" size="sm" />
            </View>
          )}
        </CurrentColorContext.Provider>
      </Pressable>
      {expanded &&
        item.items?.map((child) => (
          <Place key={child.key} item={child} level={level === 1 ? 2 : 3} icons={icons} marked={marked} open={open} onToggle={onToggle} />
        ))}
    </View>
  );
}
