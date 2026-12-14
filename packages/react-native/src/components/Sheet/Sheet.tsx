import { dialogWords, type SheetProps as SharedSheetProps } from '@squilp/core';
import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text as NativeText, useWindowDimensions, View } from 'react-native';
import { useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';
import { IconButton } from '../IconButton/IconButton.js';

export type SheetProps = SharedSheetProps<ReactNode>;

// A modal panel docked to the bottom of the screen (0110), sliding up in a
// transparent Modal over background.scrim, so screen readers stay inside it.
// Close, the back button on Android, the escape gesture on iOS or a press on
// the scrim closes it. It leaves twice size.target.min of scrim above it to
// press. No new dependency: there is no drag to dismiss.
export function Sheet({ title, description, children, actions, open, onOpenChange }: SheetProps) {
  const colors = useColors();
  const window = useWindowDimensions();
  const close = () => onOpenChange(false);

  return (
    <Modal transparent visible={open} onRequestClose={close} animationType="slide" statusBarTranslucent>
      <Pressable
        style={[StyleSheet.absoluteFill, { backgroundColor: colors.backgroundScrim }]}
        onPress={close}
        accessible={false}
        importantForAccessibility="no"
        testID="sheet-scrim"
      />
      <View
        role="dialog"
        aria-modal
        aria-label={title}
        accessibilityHint={description}
        onAccessibilityEscape={close}
        style={{
          position: 'absolute',
          bottom: 0,
          alignSelf: 'center',
          width: Math.min(theme.size.overlay.md, window.width),
          maxHeight: window.height - 2 * theme.size.target.min,
          paddingBottom: theme.space.inset.sm,
          borderWidth: theme.border.width.thin,
          borderBottomWidth: 0,
          borderColor: colors.borderDefault,
          borderTopLeftRadius: theme.radius.container,
          borderTopRightRadius: theme.radius.container,
          backgroundColor: colors.backgroundModal,
          boxShadow: theme.elevation.modal,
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
          <ScrollView style={{ flexShrink: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingVertical: theme.space.inset.sm, paddingHorizontal: theme.space.inset.lg }}>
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
              paddingHorizontal: theme.space.inset.lg,
              paddingVertical: theme.space.inset.sm,
            }}
          >
            {actions}
          </View>
        )}
      </View>
    </Modal>
  );
}
