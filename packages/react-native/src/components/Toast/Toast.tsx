import { alertIcons, toastLimit, toastTimeout, toastWords, type Toaster, type ToastProps, type ToastProviderProps as SharedToastProviderProps } from '@squilp/core';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Text as NativeText, View } from 'react-native';
import { useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';
import { Button } from '../Button/Button.js';
import { Icon } from '../Icon/Icon.js';
import { IconButton } from '../IconButton/IconButton.js';

export type ToastProviderProps = SharedToastProviderProps<ReactNode>;

interface Entry extends ToastProps {
  id: number;
}

const ToastContext = createContext<Toaster | null>(null);

/** Shows and hides toasts. Needs a ToastProvider above it. */
export function useToast(): Toaster {
  const toaster = useContext(ToastContext);
  if (!toaster) throw new Error('useToast needs a ToastProvider above it');
  return toaster;
}

function ToastItem({ id, message, tone = 'info', action, dismiss }: Entry & { dismiss: (id: number) => void }) {
  const colors = useColors();

  // Heard when it arrives, and gone after toastTimeout unless it has an action.
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(message);
    if (action) return;
    const timer = setTimeout(() => dismiss(id), toastTimeout);
    return () => clearTimeout(timer);
  }, [action, dismiss, id, message]);

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'stretch',
        gap: theme.space.inline.sm,
        paddingVertical: theme.space.inset.sm,
        paddingStart: theme.space.inset.md,
        paddingEnd: theme.space.inset.sm,
        borderWidth: theme.border.width.thin,
        borderColor: colors.borderDefault,
        borderRadius: theme.radius.container,
        backgroundColor: colors.backgroundRaised,
        boxShadow: theme.elevation.overlay,
      }}
    >
      <Icon name={alertIcons[tone]} color={tone} />
      <NativeText style={[theme.text.body.md, { flex: 1, color: colors.textDefault }]}>{message}</NativeText>
      {action && (
        <Button
          variant="tertiary"
          size="sm"
          onPress={() => {
            action.onPress();
            dismiss(id);
          }}
        >
          {action.label}
        </Button>
      )}
      <IconButton icon="close" label={toastWords.dismiss} variant="tertiary" size="sm" onPress={() => dismiss(id)} />
    </View>
  );
}

// Brief messages about something that just happened, such as "Scores sent"
// (0108), in a stack at the bottom of the screen above the app. Screen readers
// hear each one as it arrives; it never takes focus.
export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Entry[]>([]);
  const next = useRef(0);
  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((toast) => toast.id !== id)), []);
  const show = useCallback((options: ToastProps) => {
    next.current += 1;
    const id = next.current;
    setToasts((list) => [...list, { ...options, id }].slice(-toastLimit));
    return id;
  }, []);
  const toaster = useMemo(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={toaster}>
      <View style={{ flex: 1 }}>
        {children}
        <View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            left: theme.layout.grid.margin.compact,
            right: theme.layout.grid.margin.compact,
            bottom: theme.space.stack.lg,
            zIndex: theme.layer.toast,
            alignItems: 'center',
            gap: theme.space.stack.sm,
          }}
        >
          {toasts.map((toast) => (
            <View key={toast.id} style={{ width: '100%', maxWidth: theme.size.overlay.md }}>
              <ToastItem {...toast} dismiss={dismiss} />
            </View>
          ))}
        </View>
      </View>
    </ToastContext.Provider>
  );
}
