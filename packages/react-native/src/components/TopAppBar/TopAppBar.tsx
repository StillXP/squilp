import { topAppBarWords, type TopAppBarProps as SharedTopAppBarProps } from '@squilp/core';
import { Text as NativeText, View } from 'react-native';
import { useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';
import { IconButton } from '../IconButton/IconButton.js';
import { Menu } from '../Menu/Menu.js';
import { Tooltip } from '../Tooltip/Tooltip.js';

export type TopAppBarProps = SharedTopAppBarProps;

// The bar across the top of a screen (0121): a back button, the screen's title
// as a header, and up to two actions with a More actions menu after them.
// It does not pad for the status bar: the app's safe area does.
export function TopAppBar({ title, onBack, actions = [], menu }: TopAppBarProps) {
  const colors = useColors();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.space.inline.xs,
        padding: theme.space.inset.sm,
        borderBottomWidth: theme.border.width.thin,
        borderBottomColor: colors.borderDefault,
        backgroundColor: colors.backgroundPage,
      }}
    >
      {onBack && (
        <Tooltip content={topAppBarWords.back}>
          <IconButton icon="back" label={topAppBarWords.back} onPress={onBack} />
        </Tooltip>
      )}
      <NativeText
        role="heading"
        numberOfLines={1}
        style={[theme.text.heading.sm, { flex: 1, color: colors.textDefault, paddingStart: onBack ? 0 : theme.space.inset.sm }]}
      >
        {title}
      </NativeText>
      {actions.map((action) => (
        <Tooltip key={action.key} content={action.label}>
          <IconButton icon={action.icon} label={action.label} onPress={action.onPress} disabled={action.disabled} />
        </Tooltip>
      ))}
      {menu && menu.length > 0 && <Menu label={topAppBarWords.more} items={menu} trigger={<IconButton icon="more" label={topAppBarWords.more} />} />}
    </View>
  );
}
