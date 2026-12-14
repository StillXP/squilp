import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { List } from './List.js';

describe('List', () => {
  test('names the list and draws each row', async () => {
    await render(<List label="Saturday's matches" items={[{ key: '1', title: 'Sand Sharks vs Dig Deep', description: 'Court 1 · 9:00' }, { key: '2', title: 'Block Party vs Ace Ventura' }]} />);
    expect(screen.getByLabelText("Saturday's matches")).toBeTruthy();
    expect(screen.getByText('Court 1 · 9:00')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  test('makes a row with onPress one button, and keeps a disabled one still', async () => {
    const onPress = jest.fn();
    await render(<List items={[{ key: '1', title: 'Sand Sharks vs Dig Deep', onPress }, { key: '2', title: 'Net Gains vs Side Out', onPress, disabled: true }]} />);
    await fireEvent.press(screen.getByRole('button', { name: /Sand Sharks/ }));
    await fireEvent.press(screen.getByRole('button', { name: /Net Gains/ }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
