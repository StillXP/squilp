import type { SwitchProps as SharedSwitchProps } from '@squilp/core';
import { Pressable, Switch as NativeSwitch, Text as NativeText, View } from 'react-native';
import { useControllableState } from '../../hooks/useControllableState.js';
import { useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';

export type SwitchProps = SharedSwitchProps;

// A setting turned on or off at once (0099): one pressable with the switch
// role, at least size.target.min tall, holding the label and, at the end of
// the row, the platform's own switch, so it looks, moves and feels as people
// expect on iOS and Android. The platform switch is hidden from screen readers
// and passes presses to the row, so the row is the one thing they reach. Its
// hint is the description.
export function Switch({ label, checked, defaultChecked = false, onCheckedChange, description, disabled = false }: SwitchProps) {
  const colors = useColors();
  const [isOn, setOn] = useControllableState({ value: checked, defaultValue: defaultChecked, onChange: onCheckedChange });

  return (
    <Pressable
      role="switch"
      aria-label={label}
      aria-checked={isOn}
      aria-disabled={disabled}
      accessibilityHint={description}
      disabled={disabled}
      onPress={() => setOn(!isOn)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.inline.md, minHeight: theme.size.target.min, alignSelf: 'stretch' }}
    >
      <View style={{ flex: 1 }}>
        <NativeText style={[theme.text.body.md, { color: disabled ? colors.textDisabled : colors.textDefault }]}>{label}</NativeText>
        {description && <NativeText style={[theme.text.body.sm, { color: colors.textMuted }]}>{description}</NativeText>}
      </View>
      <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <NativeSwitch
          value={isOn}
          disabled={disabled}
          trackColor={{ false: colors.borderStrong, true: colors.backgroundAccent }}
          thumbColor={colors.backgroundRaised}
          ios_backgroundColor={colors.borderStrong}
        />
      </View>
    </Pressable>
  );
}
