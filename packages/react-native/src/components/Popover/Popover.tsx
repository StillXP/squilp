import type { PopoverProps as SharedPopoverProps } from '@squilp/core';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useControllableState } from '../../hooks/useControllableState.js';
import { useColors } from '../../internal/color.js';
import { PopoverTriggerContext } from '../../internal/popover-trigger.js';
import { theme } from '../../internal/theme.js';

export type PopoverProps = SharedPopoverProps<ReactNode>;

interface Place {
  top?: number;
  bottom?: number;
  left: number;
}

// Content anchored to the Button or Icon button that opens it (0083). It opens
// in a transparent Modal, so screen readers stay inside it, placed below the
// trigger, or above when there is more room there. A press outside it, the
// back button on Android or the escape gesture on iOS closes it.
export function Popover({ children, trigger, label, open, defaultOpen = false, onOpenChange }: PopoverProps) {
  const colors = useColors();
  const window = useWindowDimensions();
  const anchor = useRef<ComponentRef<typeof View>>(null);
  const [isOpen, setOpen] = useControllableState({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  const [place, setPlace] = useState<Place>();
  const margin = theme.layout.grid.margin.compact;
  const width = Math.min(theme.size.overlay.sm, window.width - 2 * margin);

  useEffect(() => {
    if (!isOpen) {
      setPlace(undefined);
      return;
    }
    const node = anchor.current;
    if (!node) {
      setPlace({ top: margin, left: margin });
      return;
    }
    node.measureInWindow((x, y, _width, height) => {
      const left = Math.max(margin, Math.min(x, window.width - margin - width));
      const below = window.height - (y + height);
      setPlace(below >= y ? { top: y + height + theme.space.stack.xs, left } : { bottom: window.height - y + theme.space.stack.xs, left });
    });
  }, [isOpen, margin, width, window.height, window.width]);

  const close = () => setOpen(false);
  return (
    <>
      <PopoverTriggerContext.Provider value={{ ref: anchor, expanded: isOpen, toggle: () => setOpen(!isOpen) }}>{trigger}</PopoverTriggerContext.Provider>
      <Modal transparent visible={isOpen} onRequestClose={close} animationType="none" statusBarTranslucent>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessible={false} importantForAccessibility="no" />
        {/* Hidden until it is measured, so it never shows in the wrong place. */}
        {isOpen && (
          <View
            role="dialog"
            aria-label={label}
            aria-modal
            onAccessibilityEscape={close}
            style={{
              position: 'absolute',
              ...(place ?? { top: margin, left: margin }),
              opacity: place ? 1 : 0,
              maxWidth: width,
              padding: theme.space.inset.md,
              borderWidth: theme.border.width.thin,
              borderColor: colors.borderDefault,
              borderRadius: theme.radius.container,
              backgroundColor: colors.backgroundOverlay,
              boxShadow: theme.elevation.overlay,
            }}
          >
            {children}
          </View>
        )}
      </Modal>
    </>
  );
}
