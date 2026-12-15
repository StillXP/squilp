import { selectWords, type SelectProps as SharedSelectProps } from '@squilp/core';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text as NativeText, useWindowDimensions, View } from 'react-native';
import { useControllableState } from '../../hooks/useControllableState.js';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { Field, fieldHint } from '../../internal/Field.js';
import { theme } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';

// name is the web's alone (0095).
export type SelectProps = Omit<SharedSelectProps, 'name'>;

// One choice from a list in Field's label, description and error (0095). React
// Native has no picker of its own, so the field is a button that opens the
// options in a Modal at the bottom of the screen, each a radio, titled with the
// label. Choosing closes it; so do a press outside it, the back button and the
// escape gesture. It moves onto Sheet when Sheet arrives in wave 3.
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
  const window = useWindowDimensions();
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
      <Modal transparent visible={open} onRequestClose={close} animationType="slide" statusBarTranslucent>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessible={false} importantForAccessibility="no" />
        <View
          role="dialog"
          aria-label={label}
          aria-modal
          onAccessibilityEscape={close}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            maxHeight: window.height * 0.6,
            paddingTop: theme.space.inset.md,
            paddingBottom: theme.space.inset.lg,
            borderTopWidth: theme.border.width.thin,
            borderColor: colors.borderDefault,
            borderTopLeftRadius: theme.radius.container,
            borderTopRightRadius: theme.radius.container,
            backgroundColor: colors.backgroundOverlay,
            boxShadow: theme.elevation.overlay,
          }}
        >
          <NativeText role="heading" style={[theme.text.label.lg, { color: colors.textDefault, paddingHorizontal: theme.space.inset.md, paddingBottom: theme.space.stack.sm }]}>
            {label}
          </NativeText>
          <ScrollView role="radiogroup" aria-label={label}>
            {options.map((option) => {
              const selected = option.value === chosen;
              return (
                <Pressable
                  key={option.value}
                  role="radio"
                  aria-checked={selected}
                  aria-disabled={option.disabled}
                  disabled={option.disabled}
                  onPress={() => {
                    setChosen(option.value);
                    close();
                  }}
                  style={({ pressed }) => ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: theme.space.inline.sm,
                    minHeight: theme.size.target.min,
                    paddingHorizontal: theme.space.inset.md,
                    backgroundColor: selected ? colors.backgroundAccentSubtle : pressed ? colors.backgroundSubtlePressed : 'transparent',
                  })}
                >
                  <NativeText style={[theme.text.body.md, { flex: 1, color: option.disabled ? colors.textDisabled : selected ? colors.textOnAccentSubtle : colors.textDefault }]}>
                    {option.label}
                  </NativeText>
                  {selected && (
                    <CurrentColorContext.Provider value="textOnAccentSubtle">
                      <Icon name="confirm" />
                    </CurrentColorContext.Provider>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </Modal>
    </Field>
  );
}
