import { spinnerWords, type SpinnerProps as SharedSpinnerProps } from '@squilp/core';
import { useContext } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { textRoles, theme } from '../../internal/theme.js';

export type SpinnerProps = SharedSpinnerProps;

// Something is loading and how long is unknown (0102). The platform's own
// activity indicator, as Button's loading state uses, in Squilp's color, inside
// a box of the size.icon size so it takes the same room as on the web. iOS
// draws two indicator sizes: sm and md take the small one, lg and xl the large.
export function Spinner({ label = spinnerWords.label, size = 'md', color = 'accent' }: SpinnerProps) {
  const colors = useColors();
  const current = useContext(CurrentColorContext);
  const length = theme.size.icon[size];
  return (
    <View
      accessible
      role="progressbar"
      aria-label={label}
      aria-busy
      style={{ width: length, height: length, alignItems: 'center', justifyContent: 'center' }}
    >
      <ActivityIndicator size={size === 'lg' || size === 'xl' ? 'large' : 'small'} color={colors[color === 'current' ? current : textRoles[color]]} />
    </View>
  );
}
