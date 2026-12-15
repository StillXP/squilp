import { avatarInitials, type AvatarProps as SharedAvatarProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useEffect, useState } from 'react';
import { cx } from '../../internal/cx.js';
import styles from './Avatar.module.css';

export type AvatarProps = SharedAvatarProps;

const initialsStyle = { sm: 'label-sm', md: 'label-md', lg: 'label-lg' } as const;

// A person's or a team's picture (0112), or their initials when there is no
// image or it fails to load. Named by name, unless decorative.
export function Avatar({ name, src, size = 'md', shape = 'circle', decorative = false }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const className = cx(styles.avatar, styles[size], styles[shape]);
  if (src && !failed) return <img className={className} src={src} alt={decorative ? '' : name} onError={() => setFailed(true)} />;
  return (
    <span className={cx(className, styles.initials, textStyles[initialsStyle[size]])} role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : name} aria-hidden={decorative || undefined}>
      {avatarInitials(name)}
    </span>
  );
}
