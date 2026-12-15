import type { SelectOption } from '@squilp/core';
import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text as NativeText, useWindowDimensions, View } from 'react-native';
import { Icon } from '../components/Icon/Icon.js';
import { CurrentColorContext, useColors } from './color.js';
import { theme } from './theme.js';

interface ChoiceSheetProps {
  /** The field's label: the panel's title and the list's name. */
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

// Select's and Combobox's list of options at the bottom of the screen (0095,
// 0096): a panel in a transparent Modal, titled with the label, each option a
// radio. Choosing closes it; so do a press outside it, the back button and the
// escape gesture. It moves onto Sheet when Sheet arrives in wave 3.
export function ChoiceSheet({ label, open, onClose, options, chosen, onChoose, top, empty }: ChoiceSheetProps) {
  const colors = useColors();
  const window = useWindowDimensions();
  return (
    <Modal transparent visible={open} onRequestClose={onClose} animationType="slide" statusBarTranslucent>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} importantForAccessibility="no" />
      <View
        role="dialog"
        aria-label={label}
        aria-modal
        onAccessibilityEscape={onClose}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          maxHeight: window.height * 0.6,
          paddingTop: theme.space.inset.md,
          paddingBottom: theme.space.inset.lg,
          borderTopWidth: theme.border.width.thin,
          borderColor: colors.borderDefault,
          borderTopLeftRadius: theme.radius.container,
          borderTopRightRadius: theme.radius.container,
          backgroundColor: colors.backgroundOverlay,
          boxShadow: theme.elevation.overlay,
        }}
      >
        <NativeText role="heading" style={[theme.text.label.lg, { color: colors.textDefault, paddingHorizontal: theme.space.inset.md, paddingBottom: theme.space.stack.sm }]}>
          {label}
        </NativeText>
        {top}
        {options.length === 0 && empty ? (
          <NativeText style={[theme.text.body.md, { color: colors.textMuted, paddingHorizontal: theme.space.inset.md, paddingVertical: theme.space.inset.sm }]}>{empty}</NativeText>
        ) : (
          <ScrollView role="radiogroup" aria-label={label} keyboardShouldPersistTaps="handled">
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
                    paddingHorizontal: theme.space.inset.md,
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
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}
