import { textAreaNearLimit, textAreaWords, type TextAreaProps as SharedTextAreaProps } from '@squilp/core';
import { type ComponentRef, type Ref, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Text as NativeText, TextInput } from 'react-native';
import { useControllableState } from '../../hooks/useControllableState.js';
import { useColors } from '../../internal/color.js';
import { Field, fieldHint } from '../../internal/Field.js';
import { theme } from '../../internal/theme.js';

// name is the web's alone (0094).
export type TextAreaProps = Omit<SharedTextAreaProps, 'name'> & {
  /** The input itself, for what the props do not cover, such as a toolbar that formats the selected text (0149). */
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

// Several lines of text in Field's label, description and error (0094). The
// input shows rows lines when empty and grows with the text to maxRows, then
// scrolls. With maxLength, a count under it says how many characters are used;
// the hint carries it, and the characters left are announced once near the
// limit and once at it.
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
  ref,
}: TextAreaProps) {
  const colors = useColors();
  const [text, setText] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const [focused, setFocused] = useState(false);
  const line = theme.text.body.md.lineHeight;
  const thick = error || focused;
  // Padding and the thick border's width, so the text never moves as the border changes.
  const frame = 2 * (theme.space.inset.sm + theme.border.width.thick);

  const stage = useRef<'near' | 'limit' | null>(null);
  useEffect(() => {
    if (maxLength === undefined) return;
    const now = text.length >= maxLength ? 'limit' : text.length >= maxLength * textAreaNearLimit ? 'near' : null;
    if (now && now !== stage.current) AccessibilityInfo.announceForAccessibility(now === 'limit' ? textAreaWords.limit : textAreaWords.left(maxLength - text.length));
    stage.current = now;
  }, [text, maxLength]);

  const count = maxLength === undefined ? undefined : textAreaWords.count(text.length, maxLength);

  return (
    <Field
      label={label}
      description={description}
      error={error}
      required={required}
      end={
        count && (
          <NativeText style={[theme.text.body.sm, { color: text.length >= (maxLength ?? Infinity) ? colors.textDanger : colors.textMuted, fontVariant: ['tabular-nums'] }]}>{count}</NativeText>
        )
      }
    >
      <TextInput
        ref={ref}
        multiline
        aria-label={label}
        accessibilityHint={fieldHint([error, description, count, required && textAreaWords.required])}
        aria-disabled={disabled}
        editable={!disabled}
        value={text}
        onChangeText={setText}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          onBlur?.();
        }}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        maxLength={maxLength}
        textAlignVertical="top"
        style={[
          theme.text.body.md,
          {
            minHeight: rows * line + frame,
            maxHeight: Math.max(rows, maxRows) * line + frame,
            paddingVertical: theme.space.inset.sm + (thick ? 0 : theme.border.width.thick - theme.border.width.thin),
            paddingHorizontal: theme.space.inset.md + (thick ? 0 : theme.border.width.thick - theme.border.width.thin),
            borderRadius: theme.radius.control,
            borderWidth: thick ? theme.border.width.thick : theme.border.width.thin,
            borderColor: disabled ? colors.borderDisabled : error ? colors.borderDanger : focused ? colors.borderFocus : colors.borderStrong,
            backgroundColor: disabled ? colors.backgroundDisabled : colors.backgroundRaised,
            color: disabled ? colors.textDisabled : colors.textDefault,
          },
        ]}
      />
    </Field>
  );
}
