import { badgeIcons, tagWords, type TagProps as SharedTagProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { cx } from '../../internal/cx.js';
import badgeStyles from '../Badge/Badge.module.css';
import { Icon } from '../Icon/Icon.js';
import styles from './Tag.module.css';

export type TagProps = SharedTagProps;

// A label people pick or remove, such as a filter (0113): Badge's subtle look
// and tones (0104), with a remove button named "Remove" and the words.
export function Tag({ children, tone = 'neutral', size = 'md', icon, onRemove }: TagProps) {
  const name = icon ?? badgeIcons[tone];
  return (
    <span className={cx(badgeStyles.badge, badgeStyles[size], badgeStyles[`subtle-${tone}`], textStyles[size === 'sm' ? 'label-sm' : 'label-md'], onRemove && styles.removable)}>
      {name && <Icon name={name} size="sm" />}
      {children}
      {onRemove && (
        <button type="button" className={styles.remove} aria-label={tagWords.remove(children)} onClick={onRemove}>
          <Icon name="close" size="sm" />
        </button>
      )}
    </span>
  );
}
