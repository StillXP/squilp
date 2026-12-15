import { describe, expect, jest, test } from '@jest/globals';
import { render, screen, userEvent } from '@testing-library/react-native';
import { Select } from './Select.js';

const courts = [
  { value: 'c1', label: 'Court 1' },
  { value: 'c2', label: 'Court 2' },
  { value: 'c3', label: 'Court 3', disabled: true },
];

describe('Select', () => {
  test('is a button named by its label that shows the placeholder, then the choice', async () => {
    const onValueChange = jest.fn();
    await render(<Select label="Court" options={courts} placeholder="Choose a court" onValueChange={onValueChange} />);
    const field = screen.getByRole('button', { name: 'Court' });
    expect(field).toHaveProp('accessibilityValue', { text: 'Choose a court' });
    const user = userEvent.setup();
    await user.press(field);
    expect(screen.getByRole('radio', { name: 'Court 1', checked: false })).toBeTruthy();
    await user.press(screen.getByRole('radio', { name: 'Court 2' }));
    expect(onValueChange).toHaveBeenLastCalledWith('c2');
    expect(screen.queryByRole('radio', { name: 'Court 2' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Court' })).toHaveProp('accessibilityValue', { text: 'Court 2' });
  });

  test('marks the chosen option and turns off disabled ones', async () => {
    await render(<Select label="Court" options={courts} defaultValue="c1" />);
    await userEvent.setup().press(screen.getByRole('button', { name: 'Court' }));
    expect(screen.getByRole('radio', { name: 'Court 1', checked: true })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Court 3', disabled: true })).toBeTruthy();
  });

  test('hints the error, description and Required', async () => {
    await render(<Select label="Court" options={courts} description="Where the match is played." required error="Choose a court for the match." />);
    expect(screen.getByRole('button', { name: 'Court' })).toHaveProp('accessibilityHint', 'Choose a court for the match. Where the match is played. Required');
  });

  test('does not open when disabled', async () => {
    await render(<Select label="Court" options={courts} disabled />);
    await userEvent.setup().press(screen.getByRole('button', { name: 'Court' }));
    expect(screen.queryByRole('radio')).toBeNull();
  });
});
