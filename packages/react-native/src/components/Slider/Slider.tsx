import { sliderValue, type SliderProps as SharedSliderProps } from '@squilp/core';
import { useRef, useState } from 'react';
import { Text as NativeText, View, type GestureResponderEvent } from 'react-native';
import { useControllableState } from '../../hooks/useControllableState.js';
import { useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';

// name is the web's alone (0100).
export type SliderProps = Omit<SharedSliderProps, 'name'>;

// A value picked by dragging along a track (0100). React Native has no slider
// of its own, so this one is drawn: a view with the adjustable role, at least
// size.target.min tall, that follows a finger along it. Screen readers swipe
// up and down to move it a step, through the increment and decrement actions,
// and hear formatValue's words. The label and the value sit above the track.
export function Slider({
  label,
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  formatValue,
  description,
  disabled = false,
}: SliderProps) {
  const colors = useColors();
  const [current, setCurrent] = useControllableState({ value, defaultValue: defaultValue ?? min, onChange: onValueChange });
  const [width, setWidth] = useState(0);
  const start = useRef(0);
  const latest = useRef(current);
  latest.current = current;
  const thumb = theme.size.icon.md;
  const shown = formatValue ? formatValue(current) : String(current);
  const ratio = max > min ? (current - min) / (max - min) : 0;

  const choose = (next: number) => {
    const fitted = sliderValue(next, min, max, step);
    if (fitted !== latest.current) {
      latest.current = fitted;
      setCurrent(fitted);
    }
  };
  // The finger's place along the track, from the thumb's center at one end to
  // its center at the other.
  const follow = (pageX: number) => {
    if (width <= thumb) return;
    const along = Math.min(1, Math.max(0, (pageX - start.current - thumb / 2) / (width - thumb)));
    choose(min + along * (max - min));
  };
  const grant = (event: GestureResponderEvent) => {
    start.current = event.nativeEvent.pageX - event.nativeEvent.locationX;
    follow(event.nativeEvent.pageX);
  };

  const done = disabled ? colors.textDisabled : colors.backgroundAccent;
  const left = disabled ? colors.borderDisabled : colors.borderStrong;
  const bar = theme.size.icon.sm / 4;

  return (
    <View style={{ gap: theme.space.stack.xs, alignSelf: 'stretch' }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: theme.space.inline.md }} aria-hidden>
        <NativeText style={[theme.text.label.md, { flexShrink: 1, color: disabled ? colors.textDisabled : colors.textDefault }]}>{label}</NativeText>
        <NativeText style={[theme.text.body.md, { color: disabled ? colors.textMuted : colors.textDefault, fontVariant: ['tabular-nums'] }]}>{shown}</NativeText>
      </View>
      {description && (
        <NativeText style={[theme.text.body.sm, { color: colors.textMuted }]} aria-hidden>
          {description}
        </NativeText>
      )}
      <View
        accessible
        accessibilityRole="adjustable"
        aria-label={label}
        aria-disabled={disabled}
        accessibilityHint={description}
        accessibilityValue={{ min, max, now: current, text: shown }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(event) => {
          if (disabled) return;
          if (event.nativeEvent.actionName === 'increment') choose(latest.current + step);
          if (event.nativeEvent.actionName === 'decrement') choose(latest.current - step);
        }}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => !disabled}
        onMoveShouldSetResponder={() => !disabled}
        onResponderTerminationRequest={() => false}
        onResponderGrant={grant}
        onResponderMove={(event) => follow(event.nativeEvent.pageX)}
        style={{ minHeight: theme.size.target.min, justifyContent: 'center' }}
      >
        <View pointerEvents="none" style={{ marginHorizontal: thumb / 2, height: bar, borderRadius: theme.radius.pill, backgroundColor: left }}>
          <View style={{ width: `${ratio * 100}%`, height: bar, borderRadius: theme.radius.pill, backgroundColor: done }} />
        </View>
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: ratio * Math.max(0, width - thumb),
            width: thumb,
            height: thumb,
            borderRadius: theme.radius.pill,
            borderWidth: theme.border.width.thick,
            borderColor: done,
            backgroundColor: colors.backgroundRaised,
          }}
        />
      </View>
    </View>
  );
}
