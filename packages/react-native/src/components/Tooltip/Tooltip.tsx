import type { TooltipProps as SharedTooltipProps } from '@squilp/core';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Modal, Text as NativeText, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';
import { TooltipTriggerContext } from '../../internal/tooltip-trigger.js';

export type TooltipProps = SharedTooltipProps<ReactNode>;

interface Place {
  top?: number;
  bottom?: number;
  left: number;
}

// A few words about the Button or Icon button it wraps (0107). Touch screens
// have no hover, so a long press on the button shows them in a bubble above
// it, or below when there is no room, until the next press anywhere. Screen
// readers hear them as the button's hint, unless they are its own name.
export function Tooltip({ children, content }: TooltipProps) {
  const colors = useColors();
  const window = useWindowDimensions();
  const anchor = useRef<ComponentRef<typeof View>>(null);
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<Place>();
  const margin = theme.layout.grid.margin.compact;
  const width = Math.min(theme.size.overlay.sm, window.width - 2 * margin);

  useEffect(() => {
    if (!open) {
      setPlace(undefined);
      return;
    }
    anchor.current?.measureInWindow((x, y, _width, height) => {
      const left = Math.max(margin, Math.min(x, window.width - margin - width));
      setPlace(y >= window.height - (y + height) ? { bottom: window.height - y + theme.space.stack.xs, left } : { top: y + height + theme.space.stack.xs, left });
    });
  }, [open, margin, width, window.height, window.width]);

  const close = () => setOpen(false);
  return (
    <>
      <View ref={anchor} collapsable={false} style={{ alignSelf: 'flex-start' }}>
        <TooltipTriggerContext.Provider value={{ content, show: () => setOpen(true) }}>{children}</TooltipTriggerContext.Provider>
      </View>
      <Modal transparent visible={open} onRequestClose={close} animationType="none" statusBarTranslucent>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessible={false} importantForAccessibility="no" />
        {open && (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              ...(place ?? { top: margin, left: margin }),
              opacity: place ? 1 : 0,
              maxWidth: width,
              padding: theme.space.inset.sm,
              borderWidth: theme.border.width.thin,
              borderColor: colors.borderDefault,
              borderRadius: theme.radius.control,
              backgroundColor: colors.backgroundOverlay,
              boxShadow: theme.elevation.overlay,
            }}
          >
            <NativeText style={[theme.text.body.sm, { color: colors.textDefault }]}>{content}</NativeText>
          </View>
        )}
      </Modal>
    </>
  );
}
