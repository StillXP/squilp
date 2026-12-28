import type { ButtonSize, ButtonVariant } from '@squilp/core';
import { theme, type ColorRole } from './theme.js';

// Button's colors per variant, shared with Icon button: the same roles as the
// web's CSS (0076). Touch has no hover, so pressed is the only state.
export interface ButtonLook {
  background: ColorRole | undefined;
  backgroundPressed: ColorRole;
  text: ColorRole;
  textPressed: ColorRole;
  border: ColorRole | undefined;
}

export const buttonLooks: Record<ButtonVariant, ButtonLook> = {
  primary: { background: 'backgroundAccent', backgroundPressed: 'backgroundAccentPressed', text: 'textOnAccent', textPressed: 'textOnAccent', border: undefined },
  secondary: { background: undefined, backgroundPressed: 'backgroundSubtlePressed', text: 'textDefault', textPressed: 'textDefault', border: 'borderStrong' },
  tertiary: { background: undefined, backgroundPressed: 'backgroundAccentSubtlePressed', text: 'textAccent', textPressed: 'textOnAccentSubtle', border: undefined },
  danger: { background: 'backgroundDanger', backgroundPressed: 'backgroundDangerPressed', text: 'textOnDanger', textPressed: 'textOnDanger', border: undefined },
  'danger-secondary': { background: undefined, backgroundPressed: 'backgroundDangerSubtle', text: 'textDanger', textPressed: 'textDanger', border: 'borderDanger' },
};

// The background, border and text roles for a state.
export function buttonColors(variant: ButtonVariant, { pressed, disabled }: { pressed: boolean; disabled: boolean }) {
  const look = buttonLooks[variant];
  return {
    background: disabled ? (variant === 'tertiary' ? undefined : ('backgroundDisabled' as const)) : pressed ? look.backgroundPressed : look.background,
    border: disabled && look.border ? ('borderDisabled' as const) : look.border,
    text: disabled ? ('textDisabled' as const) : pressed ? look.textPressed : look.text,
  };
}

// How far a press reaches past a control of this size, so it meets size.target.min.
export const slopFor = (size: ButtonSize) => Math.max(0, (theme.size.target.min - theme.size.control[size]) / 2);
