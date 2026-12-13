import { sizeClassFor, type SizeClass } from '@squilp/core';
import { useWindowDimensions } from 'react-native';

// The window's size class: compact, medium or expanded (decision records 0048
// and 0082). It changes as the window does, such as on rotation or in split view.
// For a part of the screen, measure it and use sizeClassFor, as Grid does.
export function useSizeClass(): SizeClass {
  return sizeClassFor(useWindowDimensions().width);
}
