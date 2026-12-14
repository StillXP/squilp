import { selectWords, type SelectProps as SharedSelectProps } from '@squilp/core';
import { useState } from 'react';
import { Pressable, Text as NativeText } from 'react-native';
import { useControllableState } from '../../hooks/useControllableState.js';
import { ChoiceSheet } from '../../internal/ChoiceSheet.js';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { Field, fieldHint } from '../../internal/Field.js';
import { theme } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';

// name is the web's alone (0095).
export type SelectProps = Omit<SharedSelectProps, 'name'>;

// One choice from a list in Field's label, description and error (0095). React
// Native has no picker of its own, so the field is a button that opens the
// options at the bottom of the screen, in the shared ChoiceSheet.
export function Select({
  label,
  options,
  value,
  defaultValue = '',
  onValueChange,
  description,
  error,
  placeholder = selectWords.placeholder,
  size = 'md',
  required = false,
  disabled = false,
}: SelectProps) {
  const colors = useColors();
  const [chosen, setChosen] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const [open, setOpen] = useState(false);
  const choice = options.find((option) => option.value === chosen);
  const close = () => setOpen(false);
  const thick = Boolean(error);

  return (
    <Field label={label} description={description} error={error} required={required}>
      <Pressable
        role="button"
        aria-label={label}
        accessibilityValue={{ text: choice?.label ?? placeholder }}
        accessibilityHint={fieldHint([error, description, required && selectWords.required])}
        aria-expanded={open}
        aria-disabled={disabled}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.space.inline.sm,
          minHeight: Math.max(theme.size.control[size], theme.size.target.min),
          paddingHorizontal: size === 'sm' ? theme.space.inset.sm : theme.space.inset.md,
          borderRadius: theme.radius.control,
          // An invalid field has a thick border; margin shrinks to match, so the text stays put.
          borderWidth: thick ? theme.border.width.thick : theme.border.width.thin,
          margin: thick ? 0 : theme.border.width.thick - theme.border.width.thin,
          borderColor: disabled ? colors.borderDisabled : error ? colors.borderDanger : colors.borderStrong,
          backgroundColor: disabled ? colors.backgroundDisabled : colors.backgroundRaised,
        }}
      >
        <NativeText
          numberOfLines={1}
          style={[theme.text.body.md, { flex: 1, color: disabled ? colors.textDisabled : choice ? colors.textDefault : colors.textMuted }]}
        >
          {choice?.label ?? placeholder}
        </NativeText>
        <CurrentColorContext.Provider value={disabled ? 'textDisabled' : 'textMuted'}>
          <Icon name="expand" />
        </CurrentColorContext.Provider>
      </Pressable>
      <ChoiceSheet
        label={label}
        open={open}
        onClose={close}
        options={options}
        chosen={chosen}
        onChoose={(next) => {
          setChosen(next);
          close();
        }}
      />
    </Field>
  );
}
