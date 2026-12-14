import type { SkeletonProps as SharedSkeletonProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { cx } from '../../internal/cx.js';
import styles from './Skeleton.module.css';

export type SkeletonProps = SharedSkeletonProps;

// A placeholder in the shape of content that is loading (0105). Hidden from
// screen readers: the region that is loading says so with aria-busy. It
// pulses between two background tokens, and stands still when people reduce
// motion.
export function Skeleton({ shape = 'text', lines = 1, size = 'xl' }: SkeletonProps) {
  if (shape === 'circle') return <span aria-hidden="true" className={cx(styles.bone, styles.circle, styles[`size-${size}`])} />;
  if (shape === 'block') return <span aria-hidden="true" className={cx(styles.bone, styles.block)} />;
  return (
    <span aria-hidden="true" className={cx(styles.text, textStyles['body-md'])}>
      {Array.from({ length: Math.max(1, lines) }, (_, index) => (
        <span key={index} className={styles.line}>
          <span className={cx(styles.bone, styles.bar, lines > 1 && index === lines - 1 && styles.last)} />
        </span>
      ))}
    </span>
  );
}
