'use client';

import { dialogWords, type DialogProps as SharedDialogProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useId, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import { useModalDialog } from '../../internal/modal-dialog.js';
import { IconButton } from '../IconButton/IconButton.js';
import styles from './Dialog.module.css';

export type DialogProps = SharedDialogProps<ReactNode>;

// A modal dialog on the native <dialog> element (0109): showModal() puts it in
// the top layer, makes the page behind it inert, keeps focus inside and gives
// Escape. Squilp adds the scrim, focus return, the page's scroll lock, and a
// press on the scrim that closes it, except for an alertdialog.
export function Dialog({ title, description, children, actions, open, onOpenChange, role = 'dialog', size = 'md' }: DialogProps) {
  const id = useId();
  const dialog = useModalDialog(open, onOpenChange, role === 'dialog');

  return (
    <dialog
      ref={dialog.ref}
      {...dialog.props}
      role={role === 'alertdialog' ? 'alertdialog' : undefined}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      className={cx(styles.dialog, styles[size])}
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
