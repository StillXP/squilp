import { buttonLoadingText, type ButtonProps as SharedButtonProps } from '@squilp/core';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { buttonColors, slopFor } from '../../internal/button-look.js';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { usePopoverTrigger } from '../../internal/popover-trigger.js';
import { useTooltipTrigger } from '../../internal/tooltip-trigger.js';
import { theme } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';

// type is the web's alone (0076).
export type ButtonProps = Omit<SharedButtonProps, 'type'>;

const padding = { sm: theme.space.inset.sm, md: theme.space.inset.md, lg: theme.space.inset.lg } as const;
const label = { sm: theme.text.label.md, md: theme.text.label.lg, lg: theme.text.label.lg } as const;

// Triggers an action (0076, from Lock In's Button). Loading keeps the button
// reachable and ignores presses; disabled turns it off. Presses reach
// size.target.min with hitSlop, whatever the size.
export function Button({ children, variant = 'primary', size = 'md', iconStart, iconEnd, loading = false, disabled = false, fullWidth = false, onPress }: ButtonProps) {
  const colors = useColors();
  // Popover, when this button opens one, measures it and opens on its press (0083).
  const trigger = usePopoverTrigger();
  // Tooltip, when it explains this button, adds a hint and a long press (0107).
  const tooltip = useTooltipTrigger(children);
  const slop = slopFor(size);
  return (
    <Pressable
      {...tooltip}
      ref={trigger?.ref}
      role="button"
      aria-expanded={trigger?.expanded}
      aria-label={loading ? `${children}, ${buttonLoadingText}` : undefined}
      aria-busy={loading}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={
        loading
          ? undefined
          : () => {
              trigger?.toggle();
              onPress?.();
            }
      }
      hitSlop={{ top: slop, bottom: slop }}
      style={({ pressed }) => {
        const { background, border } = buttonColors(variant, { pressed: pressed && !loading, disabled });
        return {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: theme.space.inline.sm,
          minHeight: theme.size.control[size],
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
        const role = buttonColors(variant, { pressed: pressed && !loading, disabled }).text;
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
