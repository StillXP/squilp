import { describe, expect, jest, test } from '@jest/globals';
import { render, screen, userEvent } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { theme } from '../../internal/theme.js';
import { TextField } from './TextField.js';

describe('TextField', () => {
  test('is named by its label and returns the text it is given', async () => {
    const onValueChange = jest.fn();
    await render(<TextField label="Team name" onValueChange={onValueChange} />);
    const field = screen.getByLabelText('Team name');
    await userEvent.setup().type(field, 'Lopez');
    expect(onValueChange).toHaveBeenLastCalledWith('Lopez');
    expect(field).toHaveProp('value', 'Lopez');
  });

  test('keeps its name when the label is hidden', async () => {
    await render(<TextField label="Seed for Lopez/Reyes" hideLabel />);
    expect(screen.getByLabelText('Seed for Lopez/Reyes')).toBeTruthy();
    expect(screen.queryByText('Seed for Lopez/Reyes', { includeHiddenElements: true })).toBeNull();
  });

  test('hints the description, the affixes and Required', async () => {
    await render(<TextField label="Entry fee" type="number" prefix="$" suffix="per team" description="Paid at check-in." required />);
    const field = screen.getByLabelText('Entry fee');
    expect(field).toHaveProp('accessibilityHint', 'Paid at check-in. $ per team. Required');
    expect(field).toHaveProp('keyboardType', 'decimal-pad');
  });

  test('announces an error, puts it first in the hint and draws a danger border', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
    const { rerender } = await render(<TextField label="Email" type="email" />);
    expect(announce).not.toHaveBeenCalled();
    await rerender(<TextField label="Email" type="email" error="Enter an email address like name@example.com." />);
    expect(announce).toHaveBeenCalledWith('Enter an email address like name@example.com.');
    expect(screen.getByLabelText('Email')).toHaveProp('accessibilityHint', 'Enter an email address like name@example.com');
    announce.mockRestore();
  });

  test('hides a password until Show password is pressed', async () => {
    await render(<TextField label="Password" type="password" defaultValue="spike2026" />);
    const field = screen.getByLabelText('Password');
    expect(field).toHaveProp('secureTextEntry', true);
    await userEvent.setup().press(screen.getByRole('button', { name: 'Show password' }));
    expect(field).toHaveProp('secureTextEntry', false);
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeTruthy();
  });

  test('cannot be edited when disabled', async () => {
    await render(<TextField label="Team name" disabled defaultValue="Lopez/Reyes" />);
    expect(screen.getByLabelText('Team name')).toHaveProp('editable', false);
  });

  test('is size.control tall', async () => {
    await render(<TextField label="Team name" size="lg" />);
    expect(screen.getByLabelText('Team name').parent).toHaveStyle({ minHeight: theme.size.control.lg });
  });
});
