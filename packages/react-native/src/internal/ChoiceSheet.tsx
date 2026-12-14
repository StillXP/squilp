import type { SelectOption } from '@squilp/core';
import type { ReactNode } from 'react';
import { Pressable, Text as NativeText, View } from 'react-native';
import { Icon } from '../components/Icon/Icon.js';
import { Sheet } from '../components/Sheet/Sheet.js';
import { CurrentColorContext, useColors } from './color.js';
import { theme } from './theme.js';

interface ChoiceSheetProps {
  /** The field's label: the sheet's title and the list's name. */
  label: string;
  open: boolean;
  onClose: () => void;
  options: SelectOption[];
  chosen: string;
  onChoose: (value: string) => void;
  /** Shown between the title and the list, such as Combobox's search box. */
  top?: ReactNode;
  /** Shown in place of the list when it is empty. */
  empty?: string;
}

// Select's and Combobox's list of options (0095, 0096), in a Sheet (0110)
// titled with the label, each option a radio. Choosing closes it; so do Close,
// a press on the scrim, the back button and the escape gesture.
export function ChoiceSheet({ label, open, onClose, options, chosen, onChoose, top, empty }: ChoiceSheetProps) {
  const colors = useColors();
  return (
    <Sheet title={label} open={open} onOpenChange={(next) => !next && onClose()}>
      {top}
      {options.length === 0 && empty ? (
        <NativeText style={[theme.text.body.md, { color: colors.textMuted, paddingVertical: theme.space.inset.sm }]}>{empty}</NativeText>
      ) : (
        <View role="radiogroup" aria-label={label}>
          {options.map((option) => {
            const selected = option.value === chosen;
            return (
              <Pressable
                key={option.value}
                role="radio"
                aria-checked={selected}
                aria-disabled={option.disabled}
                disabled={option.disabled}
                onPress={() => onChoose(option.value)}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.space.inline.sm,
                  minHeight: theme.size.target.min,
                  paddingHorizontal: theme.space.inset.sm,
                  borderRadius: theme.radius.control,
                  backgroundColor: selected ? colors.backgroundAccentSubtle : pressed ? colors.backgroundSubtlePressed : 'transparent',
                })}
              >
                <NativeText style={[theme.text.body.md, { flex: 1, color: option.disabled ? colors.textDisabled : selected ? colors.textOnAccentSubtle : colors.textDefault }]}>
                  {option.label}
                </NativeText>
                {selected && (
                  <CurrentColorContext.Provider value="textOnAccentSubtle">
                    <Icon name="confirm" />
                  </CurrentColorContext.Provider>
                )}
              </Pressable>
            );
          })}
        </View>
      )}
    </Sheet>
  );
}
