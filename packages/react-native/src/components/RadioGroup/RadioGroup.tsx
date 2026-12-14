import { radioGroupWords, type RadioGroupProps as SharedRadioGroupProps } from '@squilp/core';
import { useEffect } from 'react';
import { AccessibilityInfo, Pressable, Text as NativeText, View } from 'react-native';
import { useControllableState } from '../../hooks/useControllableState.js';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';

// name is the web's alone (0098).
export type RadioGroupProps = Omit<SharedRadioGroupProps, 'name'>;

// One choice from a few options, all shown (0098). A view with the radiogroup
// role named by the label, holding one pressable radio per option, each at
// least size.target.min tall, its hint the option's description. The label,
// description and error are read in order as people move through the group;
// "Required" is spoken after the label. An error that appears is announced.
export function RadioGroup({
  label,
  options,
  value,
  defaultValue = '',
  onValueChange,
  description,
  error,
  direction = 'vertical',
  required = false,
  disabled = false,
}: RadioGroupProps) {
  const colors = useColors();
  const [chosen, setChosen] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const square = theme.size.icon.md;
  const ring = theme.border.width.thick;

  useEffect(() => {
    if (error) AccessibilityInfo.announceForAccessibility(error);
  }, [error]);

  return (
    <View role="radiogroup" aria-label={label} style={{ gap: theme.space.stack.xs, alignSelf: 'stretch' }}>
      <NativeText
        style={[theme.text.label.md, { color: colors.textDefault }]}
        aria-label={required ? `${label}. ${radioGroupWords.required}` : label}
      >
        {label}
        {required && <NativeText style={{ color: colors.textDanger }}>{' *'}</NativeText>}
      </NativeText>
      {description && <NativeText style={[theme.text.body.sm, { color: colors.textMuted }]}>{description}</NativeText>}
      <View
        style={{
          flexDirection: direction === 'horizontal' ? 'row' : 'column',
          flexWrap: direction === 'horizontal' ? 'wrap' : 'nowrap',
          columnGap: theme.space.inline.lg,
        }}
      >
        {options.map((option) => {
          const selected = option.value === chosen;
          const off = disabled || Boolean(option.disabled);
          return (
            <Pressable
              key={option.value}
              role="radio"
              aria-label={option.label}
              aria-checked={selected}
              aria-disabled={off}
              accessibilityHint={option.description}
              disabled={off}
              onPress={() => setChosen(option.value)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.inline.sm, minHeight: theme.size.target.min }}
            >
              <View
                style={{
                  width: square,
                  height: square,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: ring,
                  borderRadius: theme.radius.pill,
                  borderColor: off ? colors.borderDisabled : error ? colors.borderDanger : selected ? colors.borderAccent : colors.borderStrong,
                  backgroundColor: off ? colors.backgroundDisabled : colors.backgroundRaised,
                }}
              >
                {selected && (
                  <View
                    style={{
                      width: square / 2,
                      height: square / 2,
                      borderRadius: theme.radius.pill,
                      backgroundColor: off ? colors.textDisabled : colors.backgroundAccent,
                    }}
                  />
                )}
              </View>
              <View style={{ flexShrink: 1 }}>
                <NativeText style={[theme.text.body.md, { color: off ? colors.textDisabled : colors.textDefault }]}>{option.label}</NativeText>
                {option.description && <NativeText style={[theme.text.body.sm, { color: colors.textMuted }]}>{option.description}</NativeText>}
              </View>
            </Pressable>
          );
        })}
      </View>
      {error && (
        <View style={{ flexDirection: 'row', gap: theme.space.inline.xs }}>
          <CurrentColorContext.Provider value="textDanger">
            <Icon name="error" size="sm" />
          </CurrentColorContext.Provider>
          <NativeText style={[theme.text.body.sm, { flex: 1, color: colors.textDanger }]}>{error}</NativeText>
        </View>
      )}
    </View>
  );
}
