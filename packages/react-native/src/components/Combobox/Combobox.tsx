import { comboboxMatches, comboboxWords, type ComboboxProps as SharedComboboxProps } from '@squilp/core';
import { useState } from 'react';
import { AccessibilityInfo, Pressable, Text as NativeText, TextInput } from 'react-native';
import { useControllableState } from '../../hooks/useControllableState.js';
import { ChoiceSheet } from '../../internal/ChoiceSheet.js';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { Field, fieldHint } from '../../internal/Field.js';
import { theme } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';

// name is the web's alone (0096).
export type ComboboxProps = Omit<SharedComboboxProps, 'name'>;

// One choice from a long list, found by typing (0096). As Select, the field is
// a button that opens the options at the bottom of the screen, in the shared
// ChoiceSheet; above them is a search box, focused on opening, that narrows
// them to the labels containing the words and announces how many match.
export function Combobox({
  label,
  options,
  value,
  defaultValue = '',
  onValueChange,
  description,
  error,
  placeholder = comboboxWords.placeholder,
  size = 'md',
  required = false,
  disabled = false,
}: ComboboxProps) {
  const colors = useColors();
  const [chosen, setChosen] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const shown = options.filter((option) => comboboxMatches(option, query));
  const choice = options.find((option) => option.value === chosen);
  const close = () => {
    setOpen(false);
    setQuery('');
  };
  const thick = Boolean(error);

  return (
    <Field label={label} description={description} error={error} required={required}>
      <Pressable
        role="button"
        aria-label={label}
        accessibilityValue={{ text: choice?.label ?? placeholder }}
        accessibilityHint={fieldHint([error, description, required && comboboxWords.required])}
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
        options={shown}
        empty={comboboxWords.none}
        top={
          <TextInput
            aria-label={comboboxWords.search(label)}
            autoFocus
            autoCorrect={false}
            value={query}
            onChangeText={(next) => {
              setQuery(next);
              AccessibilityInfo.announceForAccessibility(comboboxWords.results(options.filter((option) => comboboxMatches(option, next)).length));
            }}
            placeholder={comboboxWords.placeholder}
            placeholderTextColor={colors.textMuted}
            style={[
              theme.text.body.md,
              {
                minHeight: theme.size.target.min,
                marginHorizontal: theme.space.inset.md,
                marginBottom: theme.space.stack.sm,
                paddingHorizontal: theme.space.inset.md,
                borderWidth: theme.border.width.thin,
                borderRadius: theme.radius.control,
                borderColor: colors.borderStrong,
                backgroundColor: colors.backgroundRaised,
                color: colors.textDefault,
              },
            ]}
          />
        }
        chosen={chosen}
        onChoose={(next) => {
          setChosen(next);
          close();
        }}
      />
    </Field>
  );
}
