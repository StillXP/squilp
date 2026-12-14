import { textFieldWords, type TextFieldProps as SharedTextFieldProps, type TextFieldType } from '@squilp/core';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Pressable, Text as NativeText, TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { useControllableState } from '../../hooks/useControllableState.js';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';
import { IconButton } from '../IconButton/IconButton.js';

// name is the web's alone (0093).
export type TextFieldProps = Omit<SharedTextFieldProps, 'name'>;

// The keyboard for each Squilp type.
const keyboards: Record<TextFieldType, KeyboardTypeOptions> = {
  text: 'default',
  email: 'email-address',
  password: 'default',
  number: 'decimal-pad',
  tel: 'phone-pad',
  url: 'url',
};

// One line of text with its label, description and error (0093). React Native
// has no label element, so the input is named by label and hinted by the
// description, the prefix and suffix, "Required" and the error. An error that
// appears is announced, as the web's live region does.
export function TextField({
  label,
  value,
  defaultValue = '',
  onValueChange,
  onBlur,
  description,
  error,
  type = 'text',
  size = 'md',
  iconStart,
  prefix,
  suffix,
  placeholder,
  required = false,
  disabled = false,
  autoComplete,
}: TextFieldProps) {
  const colors = useColors();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [text, setText] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const [shown, setShown] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (error) AccessibilityInfo.announceForAccessibility(error);
  }, [error]);

  const hint = [error, description, [prefix, suffix].filter(Boolean).join(' '), required && textFieldWords.required]
    .filter((part): part is string => Boolean(part))
    .map((part) => part.replace(/[.\s]+$/, ''))
    .join('. ') || undefined;
  const plain = type === 'email' || type === 'url' || type === 'password';
  const border = disabled ? colors.borderDisabled : error ? colors.borderDanger : focused ? colors.borderFocus : colors.borderStrong;
  const affix = (words: string) => (
    <NativeText style={[theme.text.body.md, { color: disabled ? colors.textDisabled : colors.textMuted }]} aria-hidden>
      {words}
    </NativeText>
  );

  return (
    <View style={{ gap: theme.space.stack.xs, alignSelf: 'stretch' }}>
      <NativeText style={[theme.text.label.md, { color: colors.textDefault }]} aria-hidden>
        {label}
        {required && <NativeText style={{ color: colors.textDanger }}>{' *'}</NativeText>}
      </NativeText>
      {description && (
        <NativeText style={[theme.text.body.sm, { color: colors.textMuted }]} aria-hidden>
          {description}
        </NativeText>
      )}
      {/* A press anywhere in the box focuses the input. */}
      <Pressable
        accessible={false}
        disabled={disabled}
        onPress={() => input.current?.focus()}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.space.inline.sm,
          minHeight: theme.size.control[size],
          paddingLeft: size === 'sm' ? theme.space.inset.sm : theme.space.inset.md,
          // The password button sits close to the end, its own padding doing the rest.
          paddingRight: type === 'password' && !disabled ? theme.space.inline.xs : size === 'sm' ? theme.space.inset.sm : theme.space.inset.md,
          borderRadius: theme.radius.control,
          // A focused or invalid field has a thick border; padding shrinks to match, so the text stays put.
          borderWidth: error || focused ? theme.border.width.thick : theme.border.width.thin,
          margin: error || focused ? 0 : theme.border.width.thick - theme.border.width.thin,
          borderColor: border,
          backgroundColor: disabled ? colors.backgroundDisabled : colors.backgroundRaised,
        }}
      >
        {iconStart && (
          <CurrentColorContext.Provider value={disabled ? 'textDisabled' : 'textMuted'}>
            <Icon name={iconStart} />
          </CurrentColorContext.Provider>
        )}
        {prefix && affix(prefix)}
        <TextInput
          ref={input}
          aria-label={label}
          accessibilityHint={hint}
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
          keyboardType={keyboards[type]}
          secureTextEntry={type === 'password' && !shown}
          autoCapitalize={plain ? 'none' : undefined}
          autoCorrect={plain ? false : undefined}
          autoComplete={autoComplete}
          style={[theme.text.body.md, { flex: 1, alignSelf: 'stretch', padding: 0, color: disabled ? colors.textDisabled : colors.textDefault }]}
        />
        {suffix && affix(suffix)}
        {type === 'password' && !disabled && (
          <IconButton
            icon={shown ? 'hide' : 'show'}
            label={shown ? textFieldWords.hidePassword : textFieldWords.showPassword}
            size="sm"
            onPress={() => setShown((now) => !now)}
          />
        )}
      </Pressable>
      {error && (
        <View style={{ flexDirection: 'row', gap: theme.space.inline.xs }} aria-hidden>
          <CurrentColorContext.Provider value="textDanger">
            <Icon name="error" size="sm" />
          </CurrentColorContext.Provider>
          <NativeText style={[theme.text.body.sm, { flex: 1, color: colors.textDanger }]}>{error}</NativeText>
        </View>
      )}
    </View>
  );
}
