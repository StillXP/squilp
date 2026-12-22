'use client';

import { textAreaNearLimit, textAreaWords, type TextAreaProps as SharedTextAreaProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { type Ref, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { useControllableState } from '../../hooks/useControllableState.js';
import { cx } from '../../internal/cx.js';
import { Field, fieldIds } from '../../internal/Field.js';
import styles from './TextArea.module.css';

export type TextAreaProps = SharedTextAreaProps & {
  /** The field itself, for what the props do not cover, such as a toolbar that formats the selected text (0149). */
  ref?: Ref<HTMLTextAreaElement>;
};

// Several lines of text in Field's label, description and error (0094). It
// shows rows lines when empty and grows with the text to maxRows, then
// scrolls. With maxLength, a count under it says how many characters are used,
// and a hidden live region says how many are left once, near the limit, and
// once at it, never on every key.
export function TextArea({
  label,
  value,
  defaultValue = '',
  onValueChange,
  onBlur,
  description,
  error,
  placeholder,
  rows = 3,
  maxRows = 8,
  maxLength,
  required = false,
  disabled = false,
  name,
  ref,
}: TextAreaProps) {
  const id = useId();
  const ids = { ...fieldIds(id), count: `${id}-count` };
  const area = useRef<HTMLTextAreaElement>(null);
  useImperativeHandle(ref, () => area.current as HTMLTextAreaElement, []);
  const [text, setText] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const most = Math.max(rows, maxRows);
  const describedBy = [description && ids.description, maxLength !== undefined && ids.count, error && ids.error].filter(Boolean).join(' ') || undefined;

  // The height: rows lines at least, most lines at most, from the field's own
  // line height, so it follows the text style and the reader's font size.
  useLayoutEffect(() => {
    const node = area.current;
    if (!node) return;
    const style = getComputedStyle(node);
    const line = parseFloat(style.lineHeight);
    if (!Number.isFinite(line)) return;
    const frame = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
    node.style.height = 'auto';
    const fit = node.scrollHeight + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
    node.style.height = `${Math.min(Math.max(fit, rows * line + frame), most * line + frame)}px`;
  }, [text, rows, most]);

  // Near the limit and at it, said once each time the text gets there.
  const [said, setSaid] = useState('');
  const stage = useRef<'near' | 'limit' | null>(null);
  useEffect(() => {
    if (maxLength === undefined) return;
    const now = text.length >= maxLength ? 'limit' : text.length >= maxLength * textAreaNearLimit ? 'near' : null;
    if (now && now !== stage.current) setSaid(now === 'limit' ? textAreaWords.limit : textAreaWords.left(maxLength - text.length));
    stage.current = now;
  }, [text, maxLength]);

  const count =
    maxLength === undefined ? undefined : (
      <p id={ids.count} className={cx(textStyles['body-sm'], styles.count, text.length >= maxLength && styles.full)}>
        {textAreaWords.count(text.length, maxLength)}
      </p>
    );

  return (
    <Field id={id} label={label} description={description} error={error} required={required} end={count}>
      <textarea
        ref={area}
        id={ids.input}
        className={cx(textStyles['body-md'], styles.area, error && styles.invalid)}
        rows={rows}
        name={name}
        value={text}
        placeholder={placeholder}
        maxLength={maxLength}
        disabled={disabled}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(event) => setText(event.target.value)}
        onBlur={onBlur}
      />
      {maxLength !== undefined && (
        <span className={styles.hidden} aria-live="polite">
          {said}
        </span>
      )}
    </Field>
  );
}
