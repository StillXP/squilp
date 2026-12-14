import { badgeIcons, tagWords, type TagProps as SharedTagProps } from '@squilp/core';
import { Pressable, Text as NativeText, View } from 'react-native';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';
import { look } from '../Badge/Badge.js';
import { Icon } from '../Icon/Icon.js';

export type TagProps = SharedTagProps;

// A label people pick or remove, such as a filter (0113): Badge's subtle look
// and tones (0104), with a remove button named "Remove" and the words. Its
// press reaches size.target.min past the icon.
export function Tag({ children, tone = 'neutral', size = 'md', icon, onRemove }: TagProps) {
  const colors = useColors();
  const [background, words] = look.subtle[tone];
  const name = icon ?? badgeIcons[tone];
  const slop = Math.max(0, (theme.size.target.min - theme.size.icon.sm) / 2);
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: theme.space.inline.xs,
        paddingHorizontal: theme.space.inline.sm,
        paddingVertical: size === 'md' ? theme.space.stack.xs : 0,
        borderRadius: theme.radius.pill,
        borderWidth: theme.border.width.thin,
        borderColor: 'transparent',
        backgroundColor: colors[background],
      }}
    >
      <CurrentColorContext.Provider value={words}>
        {name && <Icon name={name} size="sm" />}
        <NativeText style={[size === 'sm' ? theme.text.label.sm : theme.text.label.md, { color: colors[words] }]}>{children}</NativeText>
        {onRemove && (
          <Pressable role="button" aria-label={tagWords.remove(children)} hitSlop={slop} onPress={onRemove}>
            <Icon name="close" size="sm" />
          </Pressable>
        )}
      </CurrentColorContext.Provider>
    </View>
  );
}
