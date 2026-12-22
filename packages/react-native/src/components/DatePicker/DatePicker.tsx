import SystemPicker, { DateTimePickerAndroid, type IOSNativeProps } from '@react-native-community/datetimepicker';
import { calendarDateFrom, calendarDateToLocal, clampDate, datePickerWords, longDate, todayDate, type DatePickerProps as SharedDatePickerProps } from '@squilp/core';
import { useRef, useState, type ComponentRef, type ComponentType } from 'react';
import { Platform, Pressable, TextInput, View } from 'react-native';
import { useDateField } from '../../hooks/useDateField.js';
import { useColorMode, useColors } from '../../internal/color.js';
import { Field, fieldHint } from '../../internal/Field.js';
import { theme } from '../../internal/theme.js';
import { Button } from '../Button/Button.js';
import { IconButton } from '../IconButton/IconButton.js';
import { Sheet } from '../Sheet/Sheet.js';

// name is the web's alone (0142).
export type DatePickerProps = Omit<SharedDatePickerProps, 'name'>;

// The package's types put its default export one level down for Node's ES
// modules; Metro and Jest give the component itself.
const SystemCalendar = SystemPicker as unknown as ComponentType<IOSNativeProps>;

// A date people type, with the system's calendar beside it for choosing one
// (0142): on iOS its inline calendar in a Sheet, on Android its date dialog.
// The whole job can be done in the text field.
export function DatePicker({
  label,
  value,
  defaultValue,
  onValueChange,
  onBlur,
  description,
  error,
  min,
  max,
  size = 'md',
  required = false,
  disabled = false,
  autoComplete = 'off',
  locale,
}: DatePickerProps) {
  const colors = useColors();
  const mode = useColorMode();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const field = useDateField({ value, defaultValue, onValueChange, description, error, min, max, locale });
  const [focused, setFocused] = useState(false);
  // The day iOS's calendar shows while its sheet is open, kept only on Done.
  const [pending, setPending] = useState<string | null>(null);

  const limits = {
    minimumDate: field.min ? calendarDateToLocal(field.min) : undefined,
    maximumDate: field.max ? calendarDateToLocal(field.max) : undefined,
  };
  const openCalendar = () => {
    const start = clampDate(field.date || todayDate(), field.min, field.max);
    if (Platform.OS === 'ios') setPending(start);
    else DateTimePickerAndroid.open({ ...limits, mode: 'date', value: calendarDateToLocal(start), onValueChange: (_event, day) => field.choose(calendarDateFrom(day)) });
  };

  const thick = Boolean(field.error) || focused;
  return (
    <Field label={label} description={field.description} error={field.error} required={required}>
      {/* A press anywhere in the box focuses the input. */}
      <Pressable
        accessible={false}
        disabled={disabled}
        onPress={() => input.current?.focus()}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.space.inline.sm,
          minHeight: theme.size.control[size],
          paddingStart: size === 'sm' ? theme.space.inset.sm : theme.space.inset.md,
          // The calendar button sits close to the end, its own padding doing the rest.
          paddingEnd: disabled ? theme.space.inset.md : theme.space.inline.xs,
          borderRadius: theme.radius.control,
          // A focused or invalid field has a thick border; the margin shrinks to match, so the text stays put.
          borderWidth: thick ? theme.border.width.thick : theme.border.width.thin,
          margin: thick ? 0 : theme.border.width.thick - theme.border.width.thin,
          borderColor: disabled ? colors.borderDisabled : field.error ? colors.borderDanger : focused ? colors.borderFocus : colors.borderStrong,
          backgroundColor: disabled ? colors.backgroundDisabled : colors.backgroundRaised,
        }}
      >
        <TextInput
          ref={input}
          aria-label={label}
          accessibilityHint={fieldHint([field.error, field.description, required && datePickerWords.required])}
          aria-disabled={disabled}
          editable={!disabled}
          value={field.text}
          onChangeText={field.type}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            field.leave();
            onBlur?.();
          }}
          // Numbers first on iOS, with letters a key away for a month's name.
          keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
          autoCorrect={false}
          autoComplete={autoComplete === 'bday' ? 'birthdate-full' : 'off'}
          style={[theme.text.body.md, { flex: 1, alignSelf: 'stretch', padding: 0, color: disabled ? colors.textDisabled : colors.textDefault }]}
        />
        {!disabled && <IconButton icon="date" size="sm" label={datePickerWords.choose(label, field.date && longDate(field.date, locale))} onPress={openCalendar} />}
      </Pressable>
      {pending !== null && (
        <Sheet
          title={datePickerWords.calendar(label)}
          open
          onOpenChange={() => setPending(null)}
          actions={
            <Button
              onPress={() => {
                field.choose(pending);
                setPending(null);
              }}
            >
              {datePickerWords.done}
            </Button>
          }
        >
          {/* The calendar needs a little more room than the sheet leaves on the narrowest phones. */}
          <View style={{ marginHorizontal: -theme.space.inset.sm }}>
            <SystemCalendar
              {...limits}
              testID="date-picker-calendar"
              mode="date"
              display="inline"
              value={calendarDateToLocal(pending)}
              onValueChange={(_event, day) => setPending(calendarDateFrom(day))}
              locale={locale}
              themeVariant={mode === 'dark' ? 'dark' : 'light'}
              accentColor={colors.textAccent}
            />
          </View>
        </Sheet>
      )}
    </Field>
  );
}
