import type { EmptyStateProps as SharedEmptyStateProps } from '@squilp/core';
import type { ReactNode } from 'react';
import { Heading } from '../Heading/Heading.js';
import { Icon } from '../Icon/Icon.js';
import { Text } from '../Text/Text.js';
import styles from './EmptyState.module.css';

export type EmptyStateProps = SharedEmptyStateProps<ReactNode>;

// What a page or a region shows when it has nothing to show yet (0114): a
// muted icon, a heading, a sentence and one way forward, centered.
export function EmptyState({ title, description, icon, action, headingLevel = 2 }: EmptyStateProps) {
  return (
    <div className={styles.empty}>
      {icon && <Icon name={icon} size="xl" color="muted" />}
      <div className={styles.words}>
        <Heading level={headingLevel} size="sm">
          {title}
        </Heading>
        {description && <Text color="muted">{description}</Text>}
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
