import { createContext, useContext } from 'react';
import { useColorScheme } from 'react-native';
import { theme, type ColorMode, type ColorRole, type Colors } from './theme.js';

// The color mode SquilpProvider chose, or undefined to follow the device (0070).
export const ColorModeContext = createContext<ColorMode | undefined>(undefined);

// The color role of the text around a component, which React Native does not
// pass down by itself. Text and Heading set it, and Icon's current reads it (0068).
export const CurrentColorContext = createContext<ColorRole>('textDefault');

export function useColorMode(): ColorMode {
  const chosen = useContext(ColorModeContext);
  const scheme = useColorScheme();
  return chosen ?? (scheme === 'dark' ? 'dark' : 'light');
}

export function useColors(): Colors {
  return theme.color[useColorMode()];
}
