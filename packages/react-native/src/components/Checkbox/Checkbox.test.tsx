import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import { render, screen, userEvent } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { theme } from '../../internal/theme.js';
import { Checkbox } from './Checkbox.js';

describe('Checkbox', () => {
  let announce: jest.SpiedFunction<typeof AccessibilityInfo.announceForAccessibility>;
  beforeEach(() => {
    announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
  });

  test('is a checkbox named by its label that toggles when pressed', async () => {
    const onCheckedChange = jest.fn();
    await render(<Checkbox label="Email me the schedule" onCheckedChange={onCheckedChange} />);
    const user = userEvent.setup();
    await user.press(screen.getByRole('checkbox', { name: 'Email me the schedule', checked: false }));
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('checkbox', { name: 'Email me the schedule', checked: true })).toBeTruthy();
  });

  test('is mixed when indeterminate, and pressing it checks', async () => {
    const onCheckedChange = jest.fn();
    await render(<Checkbox label="Both days" indeterminate onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole('checkbox', { name: 'Both days', checked: 'mixed' });
    await userEvent.setup().press(box);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
  });

  test('hints the error, description and Required, and announces the error', async () => {
    await render(<Checkbox label="I agree" description="The tournament rules." required error="Agree to the rules to enter." />);
    expect(screen.getByRole('checkbox', { name: 'I agree' })).toHaveProp('accessibilityHint', 'Agree to the rules to enter. The tournament rules. Required');
    expect(announce).toHaveBeenCalledWith('Agree to the rules to enter.');
  });

  test('keeps its name, and a target to press, when the label is hidden', async () => {
    const onCheckedChange = jest.fn();
    await render(<Checkbox label="Court 1 for Open" hideLabel onCheckedChange={onCheckedChange} />);
    expect(screen.queryByText('Court 1 for Open')).toBeNull();
    const box = screen.getByRole('checkbox', { name: 'Court 1 for Open' });
    expect(box).toHaveStyle({ minWidth: theme.size.target.min, minHeight: theme.size.target.min });
    await userEvent.setup().press(box);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
  });

  test('does not change when disabled', async () => {
    const onCheckedChange = jest.fn();
    await render(<Checkbox label="Email me" disabled onCheckedChange={onCheckedChange} />);
    await userEvent.setup().press(screen.getByRole('checkbox', { name: 'Email me', disabled: true }));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });
});
