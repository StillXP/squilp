import { useEffect, useRef, type DialogHTMLAttributes, type RefObject } from 'react';

interface ModalDialog {
  ref: RefObject<HTMLDialogElement | null>;
  props: Pick<DialogHTMLAttributes<HTMLDialogElement>, 'onKeyDown' | 'onCancel' | 'onClose' | 'onClick'>;
}

// The native <dialog>, opened with showModal() while open is true, for Dialog
// and Sheet (0109, 0110). The browser makes the page inert and keeps focus
// inside; this adds focus return, Escape through onOpenChange so open stays
// the parent's, and a press on the scrim when closeOnScrim is set.
export function useModalDialog(open: boolean, onOpenChange: (open: boolean) => void, closeOnScrim: boolean): ModalDialog {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (open && !node.open) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      node.showModal();
    } else if (!open && node.open) {
      node.close();
    }
  }, [open]);

  // Closes it if it unmounts while open, so the page is not left inert.
  useEffect(() => () => ref.current?.close(), []);

  return {
    ref,
    props: {
      onKeyDown: (event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        onOpenChange(false);
      },
      onCancel: (event) => {
        event.preventDefault();
        onOpenChange(false);
      },
      onClose: () => {
        opener.current?.focus();
        opener.current = null;
        // Closed by the browser itself: tell the parent.
        if (open) onOpenChange(false);
      },
      onClick: (event) => {
        // The dialog element itself is only hit through its scrim: its panel fills it.
        if (closeOnScrim && event.target === ref.current) onOpenChange(false);
      },
    },
  };
}
