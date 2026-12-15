import { progressText, type ProgressBarProps as SharedProgressBarProps } from '@squilp/core';
import { Text as NativeText, View } from 'react-native';
import { useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';

export type ProgressBarProps = SharedProgressBarProps;

// How far along a wait with known progress is (0103). One view with the
// progressbar role, named by the label, hinted by the description, its value
// in accessibilityValue with formatValue's words. The label and the value sit
// above the bar, which fills with the accent.
export function ProgressBar({ label, value, max = 100, formatValue, description }: ProgressBarProps) {
  const colors = useColors();
  const done = Math.min(max, Math.max(0, value));
  const shown = progressText(value, max, formatValue);
  const bar = theme.size.icon.sm / 2;

  return (
    <View
      accessible
      role="progressbar"
      aria-label={label}
      accessibilityHint={description}
      accessibilityValue={{ min: 0, max, now: done, text: shown }}
      style={{ gap: theme.space.stack.xs, alignSelf: 'stretch' }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: theme.space.inline.md }}>
        <NativeText style={[theme.text.label.md, { flexShrink: 1, color: colors.textDefault }]}>{label}</NativeText>
        <NativeText style={[theme.text.body.md, { color: colors.textDefault, fontVariant: ['tabular-nums'] }]}>{shown}</NativeText>
      </View>
      {description && <NativeText style={[theme.text.body.sm, { color: colors.textMuted }]}>{description}</NativeText>}
      <View style={{ height: bar, borderRadius: theme.radius.pill, overflow: 'hidden', backgroundColor: colors.borderStrong }}>
        <View style={{ width: `${max > 0 ? (done / max) * 100 : 0}%`, height: bar, borderRadius: theme.radius.pill, backgroundColor: colors.backgroundAccent }} />
      </View>
    </View>
  );
}
