'use client';

import { paginationRange, paginationWords, type PaginationProps as SharedPaginationProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import type { MouseEvent, ReactNode } from 'react';
import { useControllableState } from '../../hooks/useControllableState.js';
import { cx } from '../../internal/cx.js';
import { Icon } from '../Icon/Icon.js';
import styles from './Pagination.module.css';

export type PaginationProps = SharedPaginationProps;

// Pages of results, one at a time (0120): a named navigation landmark with
// Previous, the pages from paginationRange and Next. With href each page is a
// link, so it works without JavaScript and opens in a new tab; without it,
// a button. The current page says so with aria-current. Web only.
export function Pagination({ count, value, defaultValue = 1, onValueChange, href, label = paginationWords.label }: PaginationProps) {
  const [page, setPage] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const last = Math.max(1, Math.floor(count));
  const current = Math.min(Math.max(1, page), last);
  const go = (to: number, content: ReactNode, props: { className: string; 'aria-label'?: string; 'aria-current'?: 'page' }, disabled = false) => {
    if (href && !disabled) {
      return (
        <a
          href={href(to)}
          {...props}
          onClick={(event: MouseEvent) => {
            if (!onValueChange || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            setPage(to);
          }}
        >
          {content}
        </a>
      );
    }
    return (
      <button type="button" {...props} disabled={disabled} onClick={() => setPage(to)}>
        {content}
      </button>
    );
  };
  return (
    <nav aria-label={label} className={styles.pagination}>
      <ul className={cx(styles.list, textStyles['label-md'])}>
        <li>
          {go(
            current - 1,
            <>
              <Icon name="previous" size="sm" />
              <span>{paginationWords.previous}</span>
            </>,
            { className: cx(styles.page, styles.step) },
            current === 1,
          )}
        </li>
        {paginationRange(current, last).map((entry, index) =>
          entry === 'gap' ? (
            <li key={`gap-${index}`} className={styles.gap} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={entry}>
              {go(entry, entry, {
                className: cx(styles.page, entry === current && styles.current),
                'aria-label': paginationWords.page(entry),
                'aria-current': entry === current ? 'page' : undefined,
              })}
            </li>
          ),
        )}
        <li>
          {go(
            current + 1,
            <>
              <span>{paginationWords.next}</span>
              <Icon name="next" size="sm" />
            </>,
            { className: cx(styles.page, styles.step) },
            current === last,
          )}
        </li>
      </ul>
    </nav>
  );
}
