import { afterEach, describe, expect, jest, test } from '@jest/globals';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Platform } from 'react-native';
import { DatePicker } from './DatePicker.js';

const field = () => screen.getByLabelText('Match day');

describe('DatePicker', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('is a text field with an example in its hint, and writes a typed date out on leaving', async () => {
    const onValueChange = jest.fn();
    await render(<DatePicker label="Match day" locale="en-US" min="2026-01-01" required onValueChange={onValueChange} />);
    expect(field().props.accessibilityHint).toBe('For example, 9/13/2026. Required');
    await fireEvent.changeText(field(), '9/13/2026');
    expect(field().props.value).toBe('9/13/2026');
    expect(onValueChange).toHaveBeenLastCalledWith('2026-09-13');
    await fireEvent(field(), 'blur');
    expect(field().props.value).toBe('September 13, 2026');
    expect(screen.getByRole('button', { name: 'Choose date for Match day, September 13, 2026' })).toBeTruthy();
  });

  test('keeps what it cannot take, and says what is wrong', async () => {
    const onValueChange = jest.fn();
    await render(<DatePicker label="Match day" locale="en-US" max="2026-12-31" onValueChange={onValueChange} />);
    await fireEvent.changeText(field(), '1/5/2027');
    expect(field().props.accessibilityHint).not.toContain('Enter');
    await fireEvent(field(), 'blur');
    expect(field().props.value).toBe('1/5/2027');
    expect(field().props.accessibilityHint).toContain('Enter a date on or before December 31, 2026');
    await fireEvent.changeText(field(), '2/30/2026');
    await fireEvent(field(), 'blur');
    expect(field().props.accessibilityHint).toContain('Enter a real date, with the year in full, such as 9/13/2026');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  test('on iOS, opens the system calendar in a sheet, and takes the day on Done', async () => {
    const onValueChange = jest.fn();
    await render(<DatePicker label="Match day" locale="en-US" defaultValue="2026-09-13" onValueChange={onValueChange} />);
    const open = () => fireEvent.press(screen.getByRole('button', { name: /^Choose date/ }));
    const pick = (day: Date) => fireEvent(screen.getByTestId('date-picker-calendar'), 'change', { nativeEvent: { timestamp: day.getTime() } });
    await open();
    expect(screen.getByRole('heading', { name: 'Choose date for Match day' })).toBeTruthy();
    // Closing without Done changes nothing.
    await pick(new Date(2026, 9, 3, 12));
    await fireEvent.press(screen.getByRole('button', { name: 'Close' }));
    expect(onValueChange).not.toHaveBeenCalled();
    await open();
    await pick(new Date(2026, 9, 4, 12));
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(onValueChange).toHaveBeenLastCalledWith('2026-10-04');
    expect(field().props.value).toBe('October 4, 2026');
    expect(screen.queryByTestId('date-picker-calendar')).toBeNull();
  });

  test('on Android, opens the system dialog with the limits', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    const open = jest.spyOn(DateTimePickerAndroid, 'open').mockImplementation(({ onValueChange }) => {
      onValueChange?.({ nativeEvent: { timestamp: 0, utcOffset: 0 } }, new Date(2026, 9, 4));
    });
    const onValueChange = jest.fn();
    await render(<DatePicker label="Match day" locale="en-US" min="2026-09-01" defaultValue="2026-09-13" onValueChange={onValueChange} />);
    await fireEvent.press(screen.getByRole('button', { name: /^Choose date/ }));
    expect(open).toHaveBeenCalledWith(expect.objectContaining({ mode: 'date', value: new Date(2026, 8, 13, 12), minimumDate: new Date(2026, 8, 1, 12) }));
    expect(onValueChange).toHaveBeenLastCalledWith('2026-10-04');
  });

  test('has no calendar button when disabled', async () => {
    await render(<DatePicker label="Match day" disabled defaultValue="2026-09-13" locale="en-GB" />);
    expect(field().props.editable).toBe(false);
    expect(field().props.value).toBe('13 September 2026');
    expect(screen.queryByRole('button')).toBeNull();
  });
});
