'use client';

import { alertIcons, alertInterrupts, toastLimit, toastTimeout, toastWords, type Toaster, type ToastProps, type ToastProviderProps as SharedToastProviderProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import { Button } from '../Button/Button.js';
import { Icon } from '../Icon/Icon.js';
import { IconButton } from '../IconButton/IconButton.js';
import styles from './Toast.module.css';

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
  const [held, setHeld] = useState(0);

  // Hides after toastTimeout unless it has an action, or the pointer or focus is on it.
  useEffect(() => {
    if (action || held > 0) return;
    const timer = window.setTimeout(() => dismiss(id), toastTimeout);
    return () => window.clearTimeout(timer);
  }, [action, held, dismiss, id]);

  const hold = () => setHeld((count) => count + 1);
  const release = () => setHeld((count) => Math.max(0, count - 1));
  return (
    <div role={alertInterrupts(tone) ? 'alert' : undefined} className={styles.toast} onPointerEnter={hold} onPointerLeave={release} onFocus={hold} onBlur={release}>
      <span className={styles.icon}>
        <Icon name={alertIcons[tone]} color={tone} />
      </span>
      <p className={cx(textStyles['body-md'], styles.message)}>{message}</p>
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
    </div>
  );
}

// Brief messages about something that just happened, such as "Scores sent"
// (0108). The provider keeps a Notifications region at the bottom of the
// viewport from the start, so screen readers hear each toast politely as it
// arrives; warning and danger toasts interrupt, as role alert. Toasts never
// take focus.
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
      {children}
      <section aria-label={toastWords.region} className={styles.region}>
        <div aria-live="polite" className={styles.list}>
          {toasts.map((toast) => (
            <ToastItem key={toast.id} {...toast} dismiss={dismiss} />
          ))}
        </div>
      </section>
    </ToastContext.Provider>
  );
}
