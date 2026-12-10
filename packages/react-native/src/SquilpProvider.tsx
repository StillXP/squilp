import type { ReactNode } from 'react';
import { ColorModeContext } from './internal/color.js';
import type { ColorMode } from './internal/theme.js';

export type { ColorMode };

export interface SquilpProviderProps {
  /** The color mode to draw in. Without it, Squilp follows the device's light or dark setting. */
  colorMode?: ColorMode;
  children: ReactNode;
}

// Sets the color mode for the components inside it, as data-color-mode does on
// the web (decision record 0070). Without a provider, components follow the device.
export function SquilpProvider({ colorMode, children }: SquilpProviderProps) {
  return <ColorModeContext.Provider value={colorMode}>{children}</ColorModeContext.Provider>;
}
