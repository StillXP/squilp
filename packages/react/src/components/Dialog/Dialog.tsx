'use client';

import { dialogWords, type DialogProps as SharedDialogProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import { IconButton } from '../IconButton/IconButton.js';
import styles from './Dialog.module.css';

export type DialogProps = SharedDialogProps<ReactNode>;

// A modal dialog on the native <dialog> element (0109): showModal() puts it in
// the top layer, makes the page behind it inert, keeps focus inside and gives
// Escape. Squilp adds the scrim, focus return, the page's scroll lock, and a
// press on the scrim that closes it, except for an alertdialog.
export function Dialog({ title, description, children, actions, open, onOpenChange, role = 'dialog', size = 'md' }: DialogProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      node.showModal();
    } else if (!open && node.open) {
      node.close();
    }
  }, [open]);

  // Closes it if it unmounts while open, so the page is not left inert.
  useEffect(() => () => dialog.current?.close(), []);

  return (
    <dialog
      ref={dialog}
      role={role === 'alertdialog' ? 'alertdialog' : undefined}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      className={cx(styles.dialog, styles[size])}
      onKeyDown={(event) => {
        // Escape asks the parent to close it, so open stays the parent's.
        if (event.key !== 'Escape') return;
        event.preventDefault();
        onOpenChange(false);
      }}
      onCancel={(event) => {
        event.preventDefault();
        onOpenChange(false);
      }}
      onClose={() => {
        opener.current?.focus();
        opener.current = null;
        // Closed by the browser itself: tell the parent.
        if (open) onOpenChange(false);
      }}
      onClick={(event) => {
        // The dialog element itself is only hit through its scrim: its panel fills it.
        if (role === 'dialog' && event.target === dialog.current) onOpenChange(false);
      }}
    >
      <div className={styles.panel}>
        <div className={styles.header}>
          <div className={styles.titles}>
            <h2 id={`${id}-title`} className={cx(textStyles['heading-sm'], styles.title)}>
              {title}
            </h2>
            {description && (
              <p id={`${id}-description`} className={cx(textStyles['body-md'], styles.description)}>
                {description}
              </p>
            )}
          </div>
          <IconButton icon="close" label={dialogWords.close} variant="tertiary" size="sm" onPress={() => onOpenChange(false)} />
        </div>
        {children && <div className={styles.body}>{children}</div>}
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    </dialog>
  );
}
