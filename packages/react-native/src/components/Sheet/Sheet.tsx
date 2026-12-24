import { dialogWords, type SheetProps as SharedSheetProps } from '@squilp/core';
import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, I18nManager, Modal, Pressable, ScrollView, StyleSheet, Text as NativeText, useWindowDimensions, View, type ViewStyle } from 'react-native';
import { useColors } from '../../internal/color.js';
import { useReduceMotion } from '../../internal/reduce-motion.js';
import { theme } from '../../internal/theme.js';
import { IconButton } from '../IconButton/IconButton.js';

export type SheetProps = SharedSheetProps<ReactNode>;

// A modal panel docked to the bottom of the screen (0110), sliding up in a
// transparent Modal over background.scrim, so screen readers stay inside it.
// Close, the back button on Android, the escape gesture on iOS or a press on
// the scrim closes it. It leaves twice size.target.min of scrim above it to
// press. No new dependency: there is no drag to dismiss.
//
// On the start side (0157) it is as tall as the screen and slides in from that
// edge, which Modal cannot do itself. Its title starts twice size.target.min
// lower, clear of the status bar and the notch, whose height only a dependency
// can tell.
export function Sheet({ title, description, children, actions, open, onOpenChange, side = 'bottom' }: SheetProps) {
  const colors = useColors();
  const window = useWindowDimensions();
  const reduce = useReduceMotion();
  const shown = useRef(new Animated.Value(0)).current;
  const close = () => onOpenChange(false);
  const start = side === 'start';
  const clearance = 2 * theme.size.target.min;
  const width = start ? Math.min(theme.size.overlay.sm, window.width - clearance) : Math.min(theme.size.overlay.md, window.width);

  useEffect(() => {
    if (!open || !start) return;
    if (reduce) {
      shown.setValue(1);
      return;
    }
    const [x1, y1, x2, y2] = theme.motion.easing.enter;
    shown.setValue(0);
    const slide = Animated.timing(shown, { toValue: 1, duration: theme.motion.duration.normal, easing: Easing.bezier(x1, y1, x2, y2), useNativeDriver: true });
    slide.start();
    return () => slide.stop();
  }, [open, start, reduce, shown]);

  const docked: Animated.WithAnimatedValue<ViewStyle> = start
    ? {
        top: 0,
        bottom: 0,
        start: 0,
        paddingTop: clearance,
        borderEndWidth: theme.border.width.thin,
        borderTopEndRadius: theme.radius.container,
        borderBottomEndRadius: theme.radius.container,
        transform: [{ translateX: shown.interpolate({ inputRange: [0, 1], outputRange: [I18nManager.isRTL ? width : -width, 0] }) }],
      }
    : {
        bottom: 0,
        alignSelf: 'center',
        maxHeight: window.height - clearance,
        borderWidth: theme.border.width.thin,
        borderBottomWidth: 0,
        borderTopLeftRadius: theme.radius.container,
        borderTopRightRadius: theme.radius.container,
      };

  return (
    <Modal transparent visible={open} onRequestClose={close} animationType={start ? 'fade' : 'slide'} statusBarTranslucent>
      <Pressable
        style={[StyleSheet.absoluteFill, { backgroundColor: colors.backgroundScrim }]}
        onPress={close}
        accessible={false}
        importantForAccessibility="no"
        testID="sheet-scrim"
      />
      <Animated.View
        role="dialog"
        aria-modal
        aria-label={title}
        accessibilityHint={description}
        onAccessibilityEscape={close}
        style={{
          position: 'absolute',
          width,
          paddingBottom: theme.space.inset.sm,
          borderColor: colors.borderDefault,
          backgroundColor: colors.backgroundModal,
          boxShadow: theme.elevation.modal,
          ...docked,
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
          <ScrollView style={start ? { flex: 1 } : { flexShrink: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingVertical: theme.space.inset.sm, paddingHorizontal: theme.space.inset.lg }}>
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
      </Animated.View>
    </Modal>
  );
}
