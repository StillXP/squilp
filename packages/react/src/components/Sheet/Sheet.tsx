'use client';

import { dialogWords, type SheetProps as SharedSheetProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useId, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import { useModalDialog } from '../../internal/modal-dialog.js';
import { IconButton } from '../IconButton/IconButton.js';
import styles from './Sheet.module.css';

export type SheetProps = SharedSheetProps<ReactNode>;

// A modal panel docked to the bottom of the screen (0110), or to its start side
// at full height for moving between places (0157), on Dialog's native
// <dialog>: the page behind it is inert, focus stays inside it and goes back
// to what opened it. Close, Escape or a press on the scrim closes it.
export function Sheet({ title, description, children, actions, open, onOpenChange, side = 'bottom' }: SheetProps) {
  const id = useId();
  const dialog = useModalDialog(open, onOpenChange, true);

  return (
    <dialog
      ref={dialog.ref}
      {...dialog.props}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      className={cx(styles.sheet, styles[side])}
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
