import { searchFieldWords, type SearchFieldProps as SharedSearchFieldProps } from '@squilp/core';
import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, TextInput } from 'react-native';
import { useControllableState } from '../../hooks/useControllableState.js';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { Field } from '../../internal/Field.js';
import { theme } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';
import { IconButton } from '../IconButton/IconButton.js';

// name is the web's alone (0101).
export type SearchFieldProps = Omit<SharedSearchFieldProps, 'name'>;

// Text to search for, in Field's label and description (0101), in a box like
// Text field's. The input has the searchbox role, is named by the label and
// hinted by the description. The keyboard's key says Search and calls
// onSearch; a clear button shows while there is text.
export function SearchField({
  label,
  hideLabel = false,
  value,
  defaultValue = '',
  onValueChange,
  onSearch,
  description,
  size = 'md',
  placeholder,
  disabled = false,
}: SearchFieldProps) {
  const colors = useColors();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [text, setText] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const [focused, setFocused] = useState(false);
  const clearable = text !== '' && !disabled;
  const inset = size === 'sm' ? theme.space.inset.sm : theme.space.inset.md;

  return (
    <Field label={label} description={description} hideLabel={hideLabel}>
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
          paddingLeft: inset,
          paddingRight: clearable ? theme.space.inline.xs : inset,
          borderRadius: theme.radius.control,
          // A focused field has a thick border; the margin shrinks to match, so the text stays put.
          borderWidth: focused ? theme.border.width.thick : theme.border.width.thin,
          margin: focused ? 0 : theme.border.width.thick - theme.border.width.thin,
          borderColor: disabled ? colors.borderDisabled : focused ? colors.borderFocus : colors.borderStrong,
          backgroundColor: disabled ? colors.backgroundDisabled : colors.backgroundRaised,
        }}
      >
        <CurrentColorContext.Provider value={disabled ? 'textDisabled' : 'textMuted'}>
          <Icon name="search" />
        </CurrentColorContext.Provider>
        <TextInput
          ref={input}
          role="searchbox"
          aria-label={label}
          accessibilityHint={description}
          aria-disabled={disabled}
          editable={!disabled}
          value={text}
          onChangeText={setText}
          onSubmitEditing={() => onSearch?.(text)}
          returnKeyType="search"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          autoCorrect={false}
          style={[theme.text.body.md, { flex: 1, alignSelf: 'stretch', padding: 0, color: disabled ? colors.textDisabled : colors.textDefault }]}
        />
        {clearable && (
          <IconButton
            icon="close"
            label={searchFieldWords.clear}
            size="sm"
            onPress={() => {
              setText('');
              input.current?.focus();
            }}
          />
        )}
      </Pressable>
    </Field>
  );
}
