import { useEffect, type ReactNode } from 'react';
import { AccessibilityInfo, Text as NativeText, View } from 'react-native';
import { Icon } from '../components/Icon/Icon.js';
import { CurrentColorContext, useColors } from './color.js';
import { theme } from './theme.js';

// An input's hint: its error, description and the rest, each without a closing
// period, joined into sentences (0093, 0094).
export function fieldHint(parts: Array<string | false | undefined>) {
  return (
    parts
      .filter((part): part is string => Boolean(part))
      .map((part) => part.replace(/[.\s]+$/, ''))
      .join('. ') || undefined
  );
}

interface FieldProps {
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
  /** Leaves the label out of sight; the input still carries it as its name (0101). */
  hideLabel?: boolean;
  /** The box with the input. */
  children: ReactNode;
  /** Shown at the end of the line under the box, such as Text area's count. */
  end?: ReactNode;
}

// The label, description and error every input shares (0093, 0094). React
// Native has no label element, so these are hidden from screen readers and the
// input carries them: the label as its name, the rest in its hint. An error
// that appears is announced, as the web's live region does.
export function Field({ label, description, error, required = false, hideLabel = false, children, end }: FieldProps) {
  const colors = useColors();

  useEffect(() => {
    if (error) AccessibilityInfo.announceForAccessibility(error);
  }, [error]);

  return (
    <View style={{ gap: theme.space.stack.xs, alignSelf: 'stretch' }}>
      {!hideLabel && (
        <NativeText style={[theme.text.label.md, { color: colors.textDefault }]} aria-hidden>
          {label}
          {required && <NativeText style={{ color: colors.textDanger }}>{' *'}</NativeText>}
        </NativeText>
      )}
      {description && (
        <NativeText style={[theme.text.body.sm, { color: colors.textMuted }]} aria-hidden>
          {description}
        </NativeText>
      )}
      {children}
      {(error || end) && (
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: theme.space.inline.md }} aria-hidden>
          <View style={{ flex: 1, flexDirection: 'row', gap: theme.space.inline.xs }}>
            {error && (
              <>
                <CurrentColorContext.Provider value="textDanger">
                  <Icon name="error" size="sm" />
                </CurrentColorContext.Provider>
                <NativeText style={[theme.text.body.sm, { flex: 1, color: colors.textDanger }]}>{error}</NativeText>
              </>
            )}
          </View>
          {end}
        </View>
      )}
    </View>
  );
}
