import { icons, iconViewBox, type IconProps as SharedIconProps } from '@squilp/core';
import { useContext } from 'react';
import { View } from 'react-native';
import { Path, Svg } from 'react-native-svg';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { textRoles, theme } from '../../internal/theme.js';

export type IconProps = SharedIconProps;

// An icon from the icon map (0052, 0068). Decorative unless it has a label,
// as Lock In's Icon was. current takes the color of the Text or Heading around
// it, so it means the same as on the web without Lock In's raw tint prop.
export function Icon({ name, size = 'md', color = 'current', filled = false, label }: IconProps) {
  const colors = useColors();
  const current = useContext(CurrentColorContext);
  const icon = icons[name];
  const length = theme.size.icon[size];
  const named = label !== undefined;
  return (
    <View
      accessible={named}
      role={named ? 'img' : undefined}
      aria-label={label}
      aria-hidden={named ? undefined : true}
      style={{ width: length, height: length }}
    >
      <Svg width={length} height={length} viewBox={iconViewBox} fill={colors[color === 'current' ? current : textRoles[color]]}>
        <Path d={filled ? icon.filled : icon.path} />
      </Svg>
    </View>
  );
}
