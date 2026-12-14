import type { AlertTone } from './alert.js';

// The words a Toast says, in one place for translation (0053).
export const toastWords = {
  region: 'Notifications',
  dismiss: 'Dismiss',
} as const;

// How long a toast with no action stays, in milliseconds, while the pointer
// and focus are elsewhere (decision record 0108). Not a motion token: it is
// reading time, and it does not drop to 0 when people reduce motion. A toast
// with an action stays until it is dismissed (WCAG 2.2.1).
export const toastTimeout = 6000;

// How many toasts show at once; a new one beyond it drops the oldest.
export const toastLimit = 3;

// What one toast shows, given to useToast().show (decision record 0108).
export interface ToastProps {
  /** A sentence, such as "Scores sent". */
  message: string;
  /**
   * The color role and icon, as Alert's.
   * @default info
   */
  tone?: AlertTone;
  /** One action, such as Undo. A toast with an action stays until it is dismissed. */
  action?: { label: string; onPress: () => void };
}

// What useToast gives on every platform.
export interface Toaster {
  /** Shows a toast and returns its id. */
  show: (options: ToastProps) => number;
  /** Hides the toast with this id. */
  dismiss: (id: number) => void;
}

// The props ToastProvider has on every platform. Node is each platform's
// React node type.
export interface ToastProviderProps<Node> {
  /** The app, or the part of it that shows toasts. Put it once, near the root. */
  children: Node;
}
