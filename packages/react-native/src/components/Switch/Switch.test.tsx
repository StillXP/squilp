import { describe, expect, jest, test } from '@jest/globals';
import { render, screen, userEvent } from '@testing-library/react-native';
import { Switch } from './Switch.js';

describe('Switch', () => {
  test('is a switch named by its label, and pressing it turns it on and off', async () => {
    const onCheckedChange = jest.fn();
    await render(<Switch label="Show scores live" description="Scores update as each rally ends." onCheckedChange={onCheckedChange} />);
    const control = screen.getByRole('switch', { name: 'Show scores live', checked: false });
    expect(control).toHaveProp('accessibilityHint', 'Scores update as each rally ends.');
    const user = userEvent.setup();
    await user.press(control);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('switch', { name: 'Show scores live', checked: true })).toBeTruthy();
    await user.press(control);
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
  });

  test('does nothing when disabled', async () => {
    const onCheckedChange = jest.fn();
    await render(<Switch label="Show scores live" disabled defaultChecked onCheckedChange={onCheckedChange} />);
    const control = screen.getByRole('switch', { name: 'Show scores live', checked: true, disabled: true });
    await userEvent.setup().press(control);
    expect(onCheckedChange).not.toHaveBeenCalled();
  });
});
