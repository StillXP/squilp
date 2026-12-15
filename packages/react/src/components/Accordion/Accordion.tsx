import type { AccordionProps as SharedAccordionProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useId, type ReactNode } from 'react';
import { useControllableState } from '../../hooks/useControllableState.js';
import { cx } from '../../internal/cx.js';
import { Icon } from '../Icon/Icon.js';
import styles from './Accordion.module.css';

export type AccordionProps = SharedAccordionProps<ReactNode>;

const none: string[] = [];

// Sections that open and close one at a time (0115), as the disclosure pattern:
// each title is a heading holding a button that says whether it is expanded,
// and controls the region under it. Any number can be open.
export function Accordion({ items, value, defaultValue = none, onValueChange, headingLevel = 3 }: AccordionProps) {
  const id = useId();
  const [open, setOpen] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const Title = `h${headingLevel}` as const;
  return (
    <div className={styles.accordion}>
      {items.map((item) => {
        const expanded = open.includes(item.value);
        const button = `${id}-${item.value}-button`;
        const panel = `${id}-${item.value}-panel`;
        return (
          <div key={item.value} className={styles.item}>
            <Title className={styles.heading}>
              <button
                type="button"
                id={button}
                className={cx(styles.trigger, textStyles['heading-xs'])}
                aria-expanded={expanded}
                aria-controls={panel}
                disabled={item.disabled}
                onClick={() => setOpen(expanded ? open.filter((entry) => entry !== item.value) : [...open, item.value])}
              >
                <span className={styles.title}>{item.title}</span>
                <span className={cx(styles.chevron, expanded && styles.expanded)}>
                  <Icon name="expand" />
                </span>
              </button>
            </Title>
            <div id={panel} role="region" aria-labelledby={button} className={styles.panel} hidden={!expanded}>
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
