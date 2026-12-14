'use client';

import { topAppBarWords, type TopAppBarProps as SharedTopAppBarProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { cx } from '../../internal/cx.js';
import { IconButton } from '../IconButton/IconButton.js';
import { Menu } from '../Menu/Menu.js';
import { Tooltip } from '../Tooltip/Tooltip.js';
import styles from './TopAppBar.module.css';

export type TopAppBarProps = SharedTopAppBarProps;

// The bar across the top of a screen (0121): a back button, the screen's title
// as its heading, and up to two actions with a More actions menu after them.
// Each icon-only action has a tooltip. The page places it; it does not stick.
export function TopAppBar({ title, onBack, actions = [], menu, headingLevel = 1 }: TopAppBarProps) {
  const Title = `h${headingLevel}` as const;
  return (
    <header className={styles.bar}>
      {onBack && (
        <Tooltip content={topAppBarWords.back}>
          <IconButton icon="back" label={topAppBarWords.back} onPress={onBack} />
        </Tooltip>
      )}
      <Title className={cx(styles.title, textStyles['heading-sm'], !onBack && styles.start)}>{title}</Title>
      {(actions.length > 0 || (menu && menu.length > 0)) && (
        <div className={styles.actions}>
          {actions.map((action) => (
            <Tooltip key={action.key} content={action.label}>
              <IconButton icon={action.icon} label={action.label} onPress={action.onPress} disabled={action.disabled} />
            </Tooltip>
          ))}
          {menu && menu.length > 0 && <Menu label={topAppBarWords.more} items={menu} trigger={<IconButton icon="more" label={topAppBarWords.more} />} />}
        </div>
      )}
    </header>
  );
}
