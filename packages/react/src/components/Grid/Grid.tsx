import { gridColumnsBySizeClass, type GridProps as SharedGridProps } from '@squilp/core';
import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import styles from './Grid.module.css';

export type GridProps = SharedGridProps<ReactNode>;

// Columns follow the size class of the grid's own width, through a container
// query, so a grid inside a card or a bracket fits its space (0069).
export function Grid({ children, columns, gap }: GridProps) {
  const counts = gridColumnsBySizeClass(columns);
  // Custom properties on the grid's own element, read by its CSS Module. Apps
  // still cannot pass a style (0031).
  const style = counts && ({
    '--grid-columns-compact': counts.compact,
    '--grid-columns-medium': counts.medium,
    '--grid-columns-expanded': counts.expanded,
  } as CSSProperties);
  return (
    <div className={styles.container}>
      <div className={cx(styles.grid, gap && styles[`gap-${gap}`])} style={style}>
        {children}
      </div>
    </div>
  );
}
