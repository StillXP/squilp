import type { ButtonGroupProps as SharedButtonGroupProps } from '@squilp/core';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { theme } from '../../internal/theme.js';

export type ButtonGroupProps = SharedButtonGroupProps<ReactNode>;

// Related Buttons and Icon buttons in a row that wraps when it runs out of
// room (0079). A group role, named when label is set.
export function ButtonGroup({ children, align = 'start', label }: ButtonGroupProps) {
  return (
    <View
      role="group"
      aria-label={label}
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: align === 'end' ? 'flex-end' : 'flex-start',
        rowGap: theme.space.stack.sm,
        columnGap: theme.space.inline.sm,
      }}
    >
      {children}
    </View>
  );
}
