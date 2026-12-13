import { describe, expect, jest, test } from '@jest/globals';
import { render, screen, userEvent } from '@testing-library/react-native';
import { theme } from '../../internal/theme.js';
import { IconButton } from './IconButton.js';

describe('IconButton', () => {
  test('is a button named by its label, and calls onPress', async () => {
    const onPress = jest.fn();
    await render(<IconButton icon="remove" label="Delete team" onPress={onPress} />);
    await userEvent.setup().press(screen.getByRole('button', { name: 'Delete team' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('is square, from size.control, and tertiary by default', async () => {
    await render(<IconButton icon="remove" label="Delete team" size="lg" />);
    expect(screen.getByRole('button')).toHaveStyle({ width: theme.size.control.lg, height: theme.size.control.lg, backgroundColor: 'transparent' });
  });

  test('reaches size.target.min with hitSlop on every side', async () => {
    await render(<IconButton icon="remove" label="Delete team" size="sm" />);
    expect(screen.getByRole('button').props.hitSlop).toBe((theme.size.target.min - theme.size.control.sm) / 2);
  });

  test('says it is loading and ignores presses', async () => {
    const onPress = jest.fn();
    await render(<IconButton icon="remove" label="Delete team" loading onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Delete team, Loading' });
    expect(button).toBeBusy();
    await userEvent.setup().press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  test('is turned off when disabled', async () => {
    const onPress = jest.fn();
    await render(<IconButton icon="remove" label="Delete team" variant="primary" disabled onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Delete team' });
    expect(button).toBeDisabled();
    expect(button).toHaveStyle({ backgroundColor: theme.color.light.backgroundDisabled });
    await userEvent.setup().press(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});
