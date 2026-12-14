import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { BottomNavigation } from './BottomNavigation.js';

describe('BottomNavigation', () => {
  test('marks the current place, and calls the place chosen', async () => {
    const teams = jest.fn();
    await render(
      <BottomNavigation
        value="events"
        items={[
          { key: 'events', label: 'Events', icon: 'date', onPress: jest.fn() },
          { key: 'teams', label: 'Teams', icon: 'team', onPress: teams },
          { key: 'players', label: 'Players', icon: 'person', onPress: jest.fn() },
        ]}
      />,
    );
    expect(screen.getByRole('tab', { name: 'Events', selected: true })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Teams', selected: false })).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: 'Teams' }));
    expect(teams).toHaveBeenCalledTimes(1);
  });

  test('is a tab bar named Main by default', async () => {
    await render(<BottomNavigation items={[{ key: 'events', label: 'Events', icon: 'date' }]} />);
    expect(screen.getAllByLabelText('Main').some((node) => node.props.role === 'tablist')).toBe(true);
  });
});
