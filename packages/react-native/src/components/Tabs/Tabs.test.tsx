import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from '../Text/Text.js';
import { Tabs } from './Tabs.js';

const items = [
  { value: 'fri', label: 'Friday', content: <Text>Check-in from 6:00.</Text> },
  { value: 'sat', label: 'Saturday', content: <Text>Pool play.</Text> },
  { value: 'mon', label: 'Monday', content: <Text>Rain date.</Text>, disabled: true },
];

describe('Tabs', () => {
  test('selects the first tab, and another when pressed', async () => {
    const onValueChange = jest.fn();
    await render(<Tabs label="Days" items={items} onValueChange={onValueChange} />);
    expect(screen.getByRole('tab', { name: 'Friday' }).props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.getByText('Check-in from 6:00.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: 'Saturday' }));
    expect(screen.getByText('Pool play.')).toBeTruthy();
    expect(screen.queryByText('Check-in from 6:00.')).toBeNull();
    expect(onValueChange).toHaveBeenLastCalledWith('sat');
  });

  test('keeps a disabled tab from being selected', async () => {
    const onValueChange = jest.fn();
    await render(<Tabs items={items} fitted onValueChange={onValueChange} />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Monday' }));
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
