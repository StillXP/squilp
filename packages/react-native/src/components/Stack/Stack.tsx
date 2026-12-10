import type { StackAlign, StackJustify, StackProps as SharedStackProps } from '@squilp/core';
import type { ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import { theme } from '../../internal/theme.js';

export type StackProps = SharedStackProps<ReactNode>;

const alignItems = { start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch' } as const satisfies Record<StackAlign, ViewStyle['alignItems']>;
const justifyContent = { start: 'flex-start', center: 'center', end: 'flex-end', between: 'space-between' } as const satisfies Record<StackJustify, ViewStyle['justifyContent']>;

// Lays children out in a row or a column. Vertical gaps come from space.stack,
// horizontal ones from space.inline (decision record 0068).
export function Stack({ children, direction = 'vertical', gap, align = 'stretch', justify = 'start', wrap = false }: StackProps) {
  const space = gap === undefined ? undefined : direction === 'vertical' ? theme.space.stack[gap] : theme.space.inline[gap as keyof typeof theme.space.inline];
  return (
    <View
      style={{
        flexDirection: direction === 'vertical' ? 'column' : 'row',
        gap: space,
        alignItems: alignItems[align],
        justifyContent: justifyContent[justify],
        flexWrap: wrap ? 'wrap' : 'nowrap',
      }}
    >
      {children}
    </View>
  );
}
