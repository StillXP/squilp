import { dialogWords, type DialogProps as SharedDialogProps } from '@squilp/core';
import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text as NativeText, useWindowDimensions, View } from 'react-native';
import { useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';
import { IconButton } from '../IconButton/IconButton.js';

export type DialogProps = SharedDialogProps<ReactNode>;

// A modal dialog in the middle of the screen (0109), in a transparent Modal so
// screen readers stay inside it, over background.scrim. Close, the back button
// on Android, the escape gesture on iOS, or a press on the scrim closes it; an
// alertdialog ignores the scrim. No new dependency.
export function Dialog({ title, description, children, actions, open, onOpenChange, role = 'dialog', size = 'md' }: DialogProps) {
  const colors = useColors();
  const window = useWindowDimensions();
  const margin = theme.layout.grid.margin.compact;
  const close = () => onOpenChange(false);

  return (
    <Modal transparent visible={open} onRequestClose={close} animationType="fade" statusBarTranslucent>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', padding: margin }]}>
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.backgroundScrim }]}
          onPress={role === 'dialog' ? close : undefined}
          accessible={false}
          importantForAccessibility="no"
          testID="dialog-scrim"
        />
        <View
          role={role}
          aria-modal
          aria-label={title}
          accessibilityHint={description}
          onAccessibilityEscape={close}
          style={{
            width: Math.min(theme.size.overlay[size], window.width - 2 * margin),
            maxHeight: window.height - 2 * margin,
            borderWidth: theme.border.width.thin,
            borderColor: colors.borderDefault,
            borderRadius: theme.radius.container,
            backgroundColor: colors.backgroundModal,
            boxShadow: theme.elevation.modal,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'flex-start',
              gap: theme.space.inline.sm,
              paddingTop: theme.space.inset.lg,
              paddingBottom: theme.space.inset.sm,
              paddingStart: theme.space.inset.lg,
              paddingEnd: theme.space.inset.sm,
            }}
          >
            <View style={{ flex: 1, gap: theme.space.stack.xs, paddingTop: theme.space.stack.xs }}>
              <NativeText role="heading" style={[theme.text.heading.sm, { color: colors.textDefault }]}>
                {title}
              </NativeText>
              {description && <NativeText style={[theme.text.body.md, { color: colors.textMuted }]}>{description}</NativeText>}
            </View>
            <IconButton icon="close" label={dialogWords.close} variant="tertiary" size="sm" onPress={close} />
          </View>
          {children && (
            <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingVertical: theme.space.inset.sm, paddingHorizontal: theme.space.inset.lg }}>
              {children}
            </ScrollView>
          )}
          {actions && (
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'flex-end',
                gap: theme.space.inline.sm,
                padding: theme.space.inset.lg,
                paddingTop: theme.space.inset.sm,
              }}
            >
              {actions}
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}
