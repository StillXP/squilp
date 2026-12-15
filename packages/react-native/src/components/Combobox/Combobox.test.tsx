import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import { render, screen, userEvent } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { Combobox } from './Combobox.js';

const teams = [
  { value: 'dig-deep', label: 'Dig Deep' },
  { value: 'spike-lee', label: 'Spike Lee' },
  { value: 'top-spin', label: 'Top Spin' },
  { value: 'kill-shots', label: 'Kill Shots', disabled: true },
];

describe('Combobox', () => {
  let announce: jest.SpiedFunction<typeof AccessibilityInfo.announceForAccessibility>;
  beforeEach(() => {
    announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
  });

  test('opens a search box that narrows the options and announces how many match', async () => {
    const onValueChange = jest.fn();
    await render(<Combobox label="Team" options={teams} onValueChange={onValueChange} />);
    const field = screen.getByRole('button', { name: 'Team' });
    expect(field).toHaveProp('accessibilityValue', { text: 'Type to search' });
    const user = userEvent.setup();
    await user.press(field);
    await user.type(screen.getByLabelText('Search Team'), 'sp');
    expect(screen.getAllByRole('radio')).toHaveLength(2);
    expect(screen.queryByRole('radio', { name: 'Dig Deep' })).toBeNull();
    expect(announce).toHaveBeenLastCalledWith('2 matches');
    await user.press(screen.getByRole('radio', { name: 'Top Spin' }));
    expect(onValueChange).toHaveBeenLastCalledWith('top-spin');
    expect(screen.getByRole('button', { name: 'Team' })).toHaveProp('accessibilityValue', { text: 'Top Spin' });
  });

  test('says when nothing matches', async () => {
    await render(<Combobox label="Team" options={teams} defaultValue="dig-deep" />);
    const user = userEvent.setup();
    await user.press(screen.getByRole('button', { name: 'Team' }));
    await user.type(screen.getByLabelText('Search Team'), 'zz');
    expect(screen.getByText('No matches')).toBeTruthy();
    expect(announce).toHaveBeenLastCalledWith('No matches');
  });

  test('marks the chosen option and turns off disabled ones', async () => {
    await render(<Combobox label="Team" options={teams} defaultValue="dig-deep" />);
    await userEvent.setup().press(screen.getByRole('button', { name: 'Team' }));
    expect(screen.getByRole('radio', { name: 'Dig Deep', checked: true })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Kill Shots', disabled: true })).toBeTruthy();
  });

  test('hints the error, description and Required', async () => {
    await render(<Combobox label="Team" options={teams} description="As on the entry form." required error="Choose your team." />);
    expect(screen.getByRole('button', { name: 'Team' })).toHaveProp('accessibilityHint', 'Choose your team. As on the entry form. Required');
  });
});
