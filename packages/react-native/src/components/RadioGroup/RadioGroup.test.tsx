import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import { render, screen, userEvent } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { RadioGroup } from './RadioGroup.js';

const divisions = [
  { value: 'open', label: 'Open', description: 'Any level.' },
  { value: 'aa', label: 'AA' },
  { value: 'b', label: 'B', disabled: true },
];

describe('RadioGroup', () => {
  let announce: jest.SpiedFunction<typeof AccessibilityInfo.announceForAccessibility>;
  beforeEach(() => {
    announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
  });

  test('is a radio group of radios, and pressing one chooses it', async () => {
    const onValueChange = jest.fn();
    await render(<RadioGroup label="Division" options={divisions} defaultValue="open" onValueChange={onValueChange} />);
    // The group is a container, not a stop of its own, so it is found by its label.
    expect(screen.getAllByLabelText('Division').some((node) => node.props.role === 'radiogroup')).toBe(true);
    expect(screen.getByRole('radio', { name: 'Open', checked: true })).toHaveProp('accessibilityHint', 'Any level.');
    await userEvent.setup().press(screen.getByRole('radio', { name: 'AA' }));
    expect(onValueChange).toHaveBeenLastCalledWith('aa');
    expect(screen.getByRole('radio', { name: 'AA', checked: true })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Open', checked: false })).toBeTruthy();
  });

  test('turns off disabled options, or all of them', async () => {
    const onValueChange = jest.fn();
    await render(<RadioGroup label="Division" options={divisions} disabled onValueChange={onValueChange} />);
    expect(screen.getAllByRole('radio', { disabled: true })).toHaveLength(3);
    await userEvent.setup().press(screen.getByRole('radio', { name: 'AA' }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  test('says Required after the label, and announces an error', async () => {
    await render(<RadioGroup label="Division" options={divisions} required error="Choose a division." />);
    expect(screen.getByLabelText('Division. Required')).toBeTruthy();
    expect(screen.getByText('Choose a division.')).toBeTruthy();
    expect(announce).toHaveBeenCalledWith('Choose a division.');
  });
});
