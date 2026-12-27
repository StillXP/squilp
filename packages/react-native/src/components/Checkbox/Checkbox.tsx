import { checkboxWords, type CheckboxProps as SharedCheckboxProps } from '@squilp/core';
import { useEffect } from 'react';
import { AccessibilityInfo, Pressable, Text as NativeText, View } from 'react-native';
import { useControllableState } from '../../hooks/useControllableState.js';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { fieldHint } from '../../internal/Field.js';
import { theme } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';

// name and value are the web's alone (0097).
export type CheckboxProps = Omit<SharedCheckboxProps, 'name' | 'value'>;

// A box people check (0097): one pressable with the checkbox role holding the
// box and the label, at least size.target.min tall, so the whole row presses.
// Its name is the label; its hint carries the error, the description and
// Required, whose text is hidden from screen readers. Indeterminate is the
// mixed state. An error that appears is announced.
export function Checkbox({
  label,
  hideLabel = false,
  checked,
  defaultChecked = false,
  onCheckedChange,
  indeterminate = false,
  description,
  error,
  required = false,
  disabled = false,
}: CheckboxProps) {
  const colors = useColors();
  const [isChecked, setChecked] = useControllableState({ value: checked, defaultValue: defaultChecked, onChange: onCheckedChange });
  const filled = isChecked || indeterminate;

  useEffect(() => {
    if (error) AccessibilityInfo.announceForAccessibility(error);
  }, [error]);

  const boxBorder = disabled ? colors.borderDisabled : error ? colors.borderDanger : filled ? colors.borderAccent : colors.borderStrong;
  const boxFill = disabled ? colors.backgroundDisabled : filled ? colors.backgroundAccent : colors.backgroundRaised;
  const under = { marginLeft: hideLabel ? 0 : theme.size.icon.md + theme.space.inline.sm };

  return (
    <View style={{ alignSelf: 'stretch' }}>
      <Pressable
        role="checkbox"
        aria-label={label}
        aria-checked={indeterminate ? 'mixed' : isChecked}
        aria-disabled={disabled}
        accessibilityHint={fieldHint([error, description, required && checkboxWords.required])}
        disabled={disabled}
        // Pressing a mixed box checks it, as on the web.
        onPress={() => setChecked(indeterminate ? true : !isChecked)}
        style={[
          { flexDirection: 'row', alignItems: 'center', gap: theme.space.inline.sm, minHeight: theme.size.target.min },
          // Alone, the box sits in a square that presses (0159).
          hideLabel && { alignSelf: 'flex-start', justifyContent: 'center', minWidth: theme.size.target.min },
        ]}
      >
        <View
          style={{
            width: theme.size.icon.md,
            height: theme.size.icon.md,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: theme.border.width.thick,
            borderRadius: theme.radius.control / 2,
            borderColor: boxBorder,
            backgroundColor: boxFill,
          }}
        >
          {filled && (
            <CurrentColorContext.Provider value={disabled ? 'textDisabled' : 'textOnAccent'}>
              <Icon name={indeterminate ? 'mixed' : 'confirm'} size="sm" />
            </CurrentColorContext.Provider>
          )}
        </View>
        {!hideLabel && (
          <NativeText style={[theme.text.body.md, { flex: 1, color: disabled ? colors.textDisabled : colors.textDefault }]}>
            {label}
            {required && <NativeText style={{ color: colors.textDanger }}>{' *'}</NativeText>}
          </NativeText>
        )}
      </Pressable>
      {description && (
        <NativeText style={[theme.text.body.sm, under, { color: colors.textMuted }]} aria-hidden>
          {description}
        </NativeText>
      )}
      {error && (
        <View style={[under, { flexDirection: 'row', gap: theme.space.inline.xs, marginTop: theme.space.stack.xs }]} aria-hidden>
          <CurrentColorContext.Provider value="textDanger">
            <Icon name="error" size="sm" />
          </CurrentColorContext.Provider>
          <NativeText style={[theme.text.body.sm, { flex: 1, color: colors.textDanger }]}>{error}</NativeText>
        </View>
      )}
    </View>
  );
}
