import { headingSizeForLevel, type HeadingProps as SharedHeadingProps, type HeadingSize } from '@squilp/core';
import type { ReactNode } from 'react';
import { Text as NativeText } from 'react-native';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { theme } from '../../internal/theme.js';

export type HeadingProps = SharedHeadingProps<ReactNode>;

const headingStyles = {
  display: theme.text.display,
  xl: theme.text.heading.xl,
  lg: theme.text.heading.lg,
  md: theme.text.heading.md,
  sm: theme.text.heading.sm,
  xs: theme.text.heading.xs,
} satisfies Record<HeadingSize, object>;

// A header for VoiceOver and TalkBack, with its look chosen apart from its level
// (decision record 0068). iOS and Android have no heading levels, so level sets
// only the default size here.
export function Heading({ children, level, size = headingSizeForLevel[level] }: HeadingProps) {
  const colors = useColors();
  return (
    <CurrentColorContext.Provider value="textDefault">
      <NativeText role="heading" style={[headingStyles[size], { color: colors.textDefault }]}>
        {children}
      </NativeText>
    </CurrentColorContext.Provider>
  );
}
