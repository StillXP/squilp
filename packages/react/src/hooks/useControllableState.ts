'use client';

import { useCallback, useRef, useState } from 'react';

export interface ControllableStateOptions<T> {
  /** The value, when the parent controls it. */
  value?: T;
  /** The first value, when the component keeps its own. */
  defaultValue: T;
  /** Called with each new value, controlled or not. */
  onChange?: (value: T) => void;
}

// A value a parent can control with value and onChange, or leave to the
// component, which starts from defaultValue (decision record 0082). React and
// React Native share this file's logic word for word.
export function useControllableState<T>({ value, defaultValue, onChange }: ControllableStateOptions<T>): [T, (next: T) => void] {
  const [own, setOwn] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : own;
  const latest = useRef({ current, controlled, onChange });
  latest.current = { current, controlled, onChange };
  const set = useCallback((next: T) => {
    const { current: before, controlled: isControlled, onChange: notify } = latest.current;
    if (Object.is(next, before)) return;
    if (!isControlled) setOwn(next);
    notify?.(next);
  }, []);
  return [current, set];
}
