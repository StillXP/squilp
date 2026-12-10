import { gridColumnsBySizeClass, sizeClassFor, type GridProps as SharedGridProps } from '@squilp/core';
import { Children, useState, type ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { theme } from '../../internal/theme.js';

export type GridProps = SharedGridProps<ReactNode>;

// Columns follow the size class of the grid's own width, measured with onLayout,
// as a container query does on the web (decision record 0069). Until the first
// layout, the window's width stands in for it.
export function Grid({ children, columns, gap }: GridProps) {
  const window = useWindowDimensions();
  const [measured, setMeasured] = useState<number>();
  const width = measured ?? window.width;
  const sizeClass = sizeClassFor(width);
  const count = gridColumnsBySizeClass(columns)?.[sizeClass] ?? theme.layout.grid.columns[sizeClass];
  const columnGap = gap ? theme.space.inline[gap] : theme.layout.grid.gutter[sizeClass];
  const rowGap = gap ? theme.space.stack[gap] : theme.layout.grid.gutter[sizeClass];
  // Rounded down, so rounding never pushes the last cell of a row onto the next.
  const cellWidth = Math.floor(((width - columnGap * (count - 1)) / count) * 100) / 100;
  return (
    <View
      onLayout={(event) => setMeasured(event.nativeEvent.layout.width)}
      style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap, rowGap }}
    >
      {Children.map(children, (child) => (
        <View style={{ width: cellWidth }}>{child}</View>
      ))}
    </View>
  );
}
