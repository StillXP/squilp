import { buttonLoadingText, type IconButtonProps as SharedIconButtonProps } from '@squilp/core';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { buttonColors, slopFor } from '../../internal/button-look.js';
import { CurrentColorContext, useColors } from '../../internal/color.js';
import { usePopoverTrigger } from '../../internal/popover-trigger.js';
import { useTooltipTrigger } from '../../internal/tooltip-trigger.js';
import { theme } from '../../internal/theme.js';
import { Icon } from '../Icon/Icon.js';

// type is the web's alone (0076).
export type IconButtonProps = Omit<SharedIconButtonProps, 'type'>;

// An action shown as an icon alone (0078), with Button's colors. The label
// names it; presses reach size.target.min on every side with hitSlop.
export function IconButton({ icon, label, variant = 'tertiary', size = 'md', loading = false, disabled = false, onPress }: IconButtonProps) {
  const colors = useColors();
  // Popover, when this button opens one, measures it and opens on its press (0083).
  const trigger = usePopoverTrigger();
  // Tooltip, when it explains this button, adds a hint and a long press (0107).
  const tooltip = useTooltipTrigger(label);
  const side = theme.size.control[size];
  const slop = slopFor(size);
  return (
    <Pressable
      {...tooltip}
      ref={trigger?.ref}
      role="button"
      aria-expanded={trigger?.expanded}
      aria-label={loading ? `${label}, ${buttonLoadingText}` : label}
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
      hitSlop={slop}
      style={({ pressed }) => {
        const { background, border } = buttonColors(variant, { pressed: pressed && !loading, disabled });
        return {
          alignItems: 'center',
          justifyContent: 'center',
          width: side,
          height: side,
          alignSelf: 'flex-start',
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
              <Icon name={icon} size={size} />
            )}
          </CurrentColorContext.Provider>
        );
      }}
    </Pressable>
  );
}
