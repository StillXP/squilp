import { alertIcons, alertInterrupts, alertWords, type AlertProps as SharedAlertProps } from '@squilp/core';
import { useEffect, type ReactNode } from 'react';
import { AccessibilityInfo, Text as NativeText, View } from 'react-native';
import { useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';
import { IconButton } from '../IconButton/IconButton.js';

export type AlertProps = SharedAlertProps<ReactNode>;

const edges = { info: 'backgroundInfo', success: 'backgroundSuccess', warning: 'backgroundWarning', danger: 'backgroundDanger' } as const;

// A message about the screen or a task (0106), on a raised surface with a
// thick start edge in the tone's color and the tone's icon. With announce,
// screen readers say its title and message when it appears; warning and
// danger also take the alert role.
export function Alert({ children, title, tone = 'info', announce = false, action, onDismiss }: AlertProps) {
  const colors = useColors();
  const message = typeof children === 'string' ? children : undefined;

  useEffect(() => {
    if (announce) AccessibilityInfo.announceForAccessibility([title, message].filter(Boolean).join('. '));
    // Announced once, when it appears.
  }, []);

  return (
    <View
      role={announce && alertInterrupts(tone) ? 'alert' : undefined}
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        alignSelf: 'stretch',
        gap: theme.space.inline.sm,
        padding: theme.space.inset.md,
        borderWidth: theme.border.width.thin,
        borderColor: colors.borderDefault,
        borderStartWidth: theme.border.width.thick,
        borderStartColor: colors[edges[tone]],
        borderRadius: theme.radius.container,
        backgroundColor: colors.backgroundRaised,
      }}
    >
      <Icon name={alertIcons[tone]} color={tone} />
      <View style={{ flex: 1, gap: theme.space.stack.xs }}>
        {title && <NativeText style={[theme.text.strong.md, { color: colors.textDefault }]}>{title}</NativeText>}
        {message !== undefined ? <NativeText style={[theme.text.body.md, { color: colors.textDefault }]}>{message}</NativeText> : children}
        {action && <View style={{ marginTop: theme.space.stack.xs, alignItems: 'flex-start' }}>{action}</View>}
      </View>
      {onDismiss && <IconButton icon="close" label={alertWords.dismiss} variant="tertiary" size="sm" onPress={onDismiss} />}
    </View>
  );
}
