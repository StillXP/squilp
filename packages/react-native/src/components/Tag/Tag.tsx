import { badgeIcons, tagWords, type TagProps as SharedTagProps } from '@squilp/core';
import { Linking, Pressable, Text as NativeText, View } from 'react-native';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';
import { look } from '../Badge/Badge.js';
import { Icon } from '../Icon/Icon.js';

export type TagProps = SharedTagProps;

// A label people pick or remove, such as a filter (0113): Badge's subtle look
// and tones (0104), with a remove button named "Remove" and the words. Its
// press reaches size.target.min past the icon. With href the whole tag is a
// link, and with onPress alone a button, showing the forward arrow (0147).
// Without onPress, href opens with the system's handler, as Link's does.
export function Tag({ children, tone = 'neutral', size = 'md', icon, onRemove, href, onPress, label }: TagProps) {
  const colors = useColors();
  const [background, words] = look.subtle[tone];
  const pressable = href !== undefined || onPress !== undefined;
  const name = icon ?? (pressable ? 'forward' : badgeIcons[tone]);
  const text = size === 'sm' ? theme.text.label.sm : theme.text.label.md;
  const slop = Math.max(0, (theme.size.target.min - theme.size.icon.sm) / 2);
  const pill = (pressed: boolean) => ({
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    alignSelf: 'flex-start' as const,
    gap: theme.space.inline.xs,
    paddingHorizontal: theme.space.inline.sm,
    paddingVertical: size === 'md' ? theme.space.stack.xs : 0,
    borderRadius: theme.radius.pill,
    borderWidth: theme.border.width.thin,
    borderColor: pressed ? colors.borderStrong : 'transparent',
    backgroundColor: colors[background],
  });
  const inside = (
    <CurrentColorContext.Provider value={words}>
      {name && <Icon name={name} size="sm" />}
      <NativeText style={[text, { color: colors[words] }]}>{children}</NativeText>
      {!pressable && onRemove && (
        <Pressable role="button" aria-label={tagWords.remove(children)} hitSlop={slop} onPress={onRemove}>
          <Icon name="close" size="sm" />
        </Pressable>
      )}
    </CurrentColorContext.Provider>
  );
  if (pressable) {
    // The pill's own height, then enough above and below to reach size.target.min.
    const height = Math.max(text.lineHeight, theme.size.icon.sm) + 2 * ((size === 'md' ? theme.space.stack.xs : 0) + theme.border.width.thin);
    const reach = Math.max(0, (theme.size.target.min - height) / 2);
    return (
      <Pressable
        role={href === undefined ? 'button' : 'link'}
        aria-label={label ?? children}
        hitSlop={{ top: reach, bottom: reach }}
        onPress={() => {
          if (onPress) onPress();
          else if (href !== undefined) void Linking.openURL(href);
        }}
        style={({ pressed }) => pill(pressed)}
      >
        {inside}
      </Pressable>
    );
  }
  return <View style={pill(false)}>{inside}</View>;
}
