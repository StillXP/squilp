import { badgeIcons, type BadgeProps as SharedBadgeProps, type BadgeTone, type BadgeVariant } from '@squilp/core';
import { Text as NativeText, View } from 'react-native';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { theme, type ColorRole } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';

export type BadgeProps = SharedBadgeProps;

// The background, words and edge for each tone and variant (0104), as on the
// web. Tag uses the subtle ones (0113).
export const look: Record<BadgeVariant, Record<BadgeTone, [ColorRole, ColorRole, ColorRole?]>> = {
  subtle: {
    neutral: ['backgroundSubtle', 'textDefault'],
    accent: ['backgroundAccentSubtle', 'textOnAccentSubtle'],
    info: ['backgroundInfoSubtle', 'textInfo'],
    success: ['backgroundSuccessSubtle', 'textSuccess'],
    warning: ['backgroundWarningSubtle', 'textWarning'],
    danger: ['backgroundDangerSubtle', 'textDanger'],
    live: ['backgroundSubtle', 'textLive'],
  },
  solid: {
    neutral: ['backgroundSubtle', 'textDefault', 'borderStrong'],
    accent: ['backgroundAccent', 'textOnAccent'],
    info: ['backgroundInfo', 'textOnInfo'],
    success: ['backgroundSuccess', 'textOnSuccess'],
    warning: ['backgroundWarning', 'textOnWarning'],
    danger: ['backgroundDanger', 'textOnDanger'],
    live: ['backgroundLive', 'textOnLive'],
  },
};

// A short status label, such as "Final" or "Live" (0104). Read as its words;
// status tones add an icon so the meaning is never color alone.
export function Badge({ children, tone = 'neutral', variant = 'subtle', size = 'md', icon, showIcon = true }: BadgeProps) {
  const colors = useColors();
  const [background, words, edge] = look[variant][tone];
  const name = showIcon ? (icon ?? badgeIcons[tone]) : undefined;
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
        borderColor: edge ? colors[edge] : 'transparent',
        backgroundColor: colors[background],
      }}
    >
      <CurrentColorContext.Provider value={words}>{name && <Icon name={name} size="sm" />}</CurrentColorContext.Provider>
      <NativeText style={[size === 'sm' ? theme.text.label.sm : theme.text.label.md, { color: colors[words] }]}>{children}</NativeText>
    </View>
  );
}
