import type { SkeletonProps as SharedSkeletonProps } from '@squilp/core';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View, type DimensionValue } from 'react-native';
import { useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';

export type SkeletonProps = SharedSkeletonProps;

// Whether people asked for less motion, kept up to date.
function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => live && setReduce(value));
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      live = false;
      subscription.remove();
    };
  }, []);
  return reduce;
}

// A placeholder in the shape of content that is loading (0105). Hidden from
// screen readers: the screen says it is loading. It pulses between two
// background tokens, as on the web, and stands still when people reduce motion.
export function Skeleton({ shape = 'text', lines = 1, size = 'xl' }: SkeletonProps) {
  const colors = useColors();
  const reduce = useReduceMotion();
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduce) {
      pulse.setValue(0);
      return;
    }
    const [x1, y1, x2, y2] = theme.motion.easing.standard;
    const step = (toValue: number) =>
      Animated.timing(pulse, { toValue, duration: theme.motion.duration.slow * 4, easing: Easing.bezier(x1, y1, x2, y2), useNativeDriver: false });
    const loop = Animated.loop(Animated.sequence([step(1), step(0)]));
    loop.start();
    return () => loop.stop();
  }, [reduce, pulse]);

  const backgroundColor = pulse.interpolate({ inputRange: [0, 1], outputRange: [colors.backgroundSubtle, colors.backgroundSubtleHover] });
  const bone = (style: object, key?: number) => <Animated.View key={key} style={[{ backgroundColor }, style]} />;

  let body;
  if (shape === 'circle') {
    const length = theme.size.icon[size];
    body = bone({ width: length, height: length, borderRadius: theme.radius.pill });
  } else if (shape === 'block') {
    body = bone({ flex: 1, alignSelf: 'stretch', minHeight: theme.size.control.md, borderRadius: theme.radius.container });
  } else {
    const { lineHeight } = theme.text.body.md;
    const count = Math.max(1, lines);
    body = Array.from({ length: count }, (_, index) => (
      <View key={index} style={{ height: lineHeight, justifyContent: 'center' }}>
        {bone({ height: theme.size.icon.sm, width: (count > 1 && index === count - 1 ? '60%' : '100%') as DimensionValue, borderRadius: theme.radius.control })}
      </View>
    ));
  }

  return (
    <View
      testID="skeleton"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={shape === 'block' ? { flex: 1, alignSelf: 'stretch' } : shape === 'text' ? { alignSelf: 'stretch' } : undefined}
    >
      {body}
    </View>
  );
}
