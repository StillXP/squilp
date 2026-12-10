import { buttonLoadingText, type ButtonProps as SharedButtonProps, type ButtonVariant } from '@squilp/core';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { theme, type ColorRole } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';

// type is the web's alone (0076).
export type ButtonProps = Omit<SharedButtonProps, 'type'>;

interface Look {
  background: ColorRole | undefined;
  backgroundPressed: ColorRole;
  text: ColorRole;
  textPressed: ColorRole;
  border: ColorRole | undefined;
}

// The same roles as the web's CSS. Touch has no hover, so pressed is the only state.
const looks: Record<ButtonVariant, Look> = {
  primary: { background: 'backgroundAccent', backgroundPressed: 'backgroundAccentPressed', text: 'textOnAccent', textPressed: 'textOnAccent', border: undefined },
  secondary: { background: undefined, backgroundPressed: 'backgroundSubtlePressed', text: 'textDefault', textPressed: 'textDefault', border: 'borderStrong' },
  tertiary: { background: undefined, backgroundPressed: 'backgroundAccentSubtlePressed', text: 'textAccent', textPressed: 'textOnAccentSubtle', border: undefined },
  danger: { background: 'backgroundDanger', backgroundPressed: 'backgroundDangerPressed', text: 'textOnDanger', textPressed: 'textOnDanger', border: undefined },
};

const padding = { sm: theme.space.inset.sm, md: theme.space.inset.md, lg: theme.space.inset.lg } as const;
const label = { sm: theme.text.label.md, md: theme.text.label.lg, lg: theme.text.label.lg } as const;

// Triggers an action (0076, from Lock In's Button). Loading keeps the button
// reachable and ignores presses; disabled turns it off. Presses reach
// size.target.min with hitSlop, whatever the size.
export function Button({ children, variant = 'primary', size = 'md', iconStart, iconEnd, loading = false, disabled = false, fullWidth = false, onPress }: ButtonProps) {
  const colors = useColors();
  const look = looks[variant];
  const height = theme.size.control[size];
  const slop = Math.max(0, (theme.size.target.min - height) / 2);
  return (
    <Pressable
      role="button"
      aria-label={loading ? `${children}, ${buttonLoadingText}` : undefined}
      aria-busy={loading}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={loading ? undefined : onPress}
      hitSlop={{ top: slop, bottom: slop }}
      style={({ pressed }) => {
        const active = pressed && !loading;
        const background = disabled ? (variant === 'tertiary' ? undefined : 'backgroundDisabled') : active ? look.backgroundPressed : look.background;
        const border = disabled && look.border ? 'borderDisabled' : look.border;
        return {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: theme.space.inline.sm,
          minHeight: height,
          paddingHorizontal: padding[size],
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          borderRadius: theme.radius.control,
          borderWidth: theme.border.width.thin,
          borderColor: border ? colors[border] : 'transparent',
          backgroundColor: background ? colors[background] : 'transparent',
        };
      }}
    >
      {({ pressed }) => {
        const role: ColorRole = disabled ? 'textDisabled' : pressed && !loading ? look.textPressed : look.text;
        return (
          <CurrentColorContext.Provider value={role}>
            {loading ? (
              <View aria-hidden>
                <ActivityIndicator size="small" color={colors[role]} />
              </View>
            ) : (
              iconStart && <Icon name={iconStart} size={size} />
            )}
            <Text style={[label[size], { color: colors[role] }]}>{children}</Text>
            {iconEnd && !loading && <Icon name={iconEnd} size={size} />}
          </CurrentColorContext.Provider>
        );
      }}
    </Pressable>
  );
}
