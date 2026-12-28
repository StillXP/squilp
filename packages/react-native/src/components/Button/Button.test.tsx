import { describe, expect, jest, test } from '@jest/globals';
import { render, screen, userEvent } from '@testing-library/react-native';
import { theme } from '../../internal/theme.js';
import { Button } from './Button.js';

describe('Button', () => {
  test('is a button named by its text, and calls onPress', async () => {
    const onPress = jest.fn();
    await render(<Button onPress={onPress}>Save score</Button>);
    await userEvent.setup().press(screen.getByRole('button', { name: 'Save score' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('takes its height from size.control and its colors from the variant', async () => {
    await render(<Button size="lg">Save score</Button>);
    expect(screen.getByRole('button')).toHaveStyle({ minHeight: theme.size.control.lg, backgroundColor: theme.color.light.backgroundAccent });
    expect(screen.getByText('Save score')).toHaveStyle({ color: theme.color.light.textOnAccent });
  });

  test('is outlined in the danger color as danger-secondary', async () => {
    await render(
      <Button variant="danger-secondary" iconStart="remove">
        Delete team
      </Button>,
    );
    expect(screen.getByRole('button')).toHaveStyle({ backgroundColor: 'transparent', borderColor: theme.color.light.borderDanger });
    expect(screen.getByText('Delete team')).toHaveStyle({ color: theme.color.light.textDanger });
  });

  test('reaches size.target.min with hitSlop', async () => {
    await render(<Button size="sm">Save score</Button>);
    const slop = (theme.size.target.min - theme.size.control.sm) / 2;
    expect(screen.getByRole('button').props.hitSlop).toEqual({ top: slop, bottom: slop });
  });

  test('says it is loading and ignores presses', async () => {
    const onPress = jest.fn();
    await render(
      <Button loading onPress={onPress}>
        Save score
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Save score, Loading' });
    expect(button).toBeBusy();
    expect(button).toBeEnabled();
    await userEvent.setup().press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  test('is turned off when disabled', async () => {
    const onPress = jest.fn();
    await render(
      <Button disabled onPress={onPress}>
        Save score
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Save score' });
    expect(button).toBeDisabled();
    await userEvent.setup().press(button);
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByText('Save score')).toHaveStyle({ color: theme.color.light.textDisabled });
  });
});
