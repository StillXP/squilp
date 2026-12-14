import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SideNavigation } from './SideNavigation.js';

describe('SideNavigation', () => {
  test('marks the current place, and calls the place chosen', async () => {
    const teams = jest.fn();
    await render(
      <SideNavigation
        value="events"
        items={[
          { key: 'events', label: 'Events', icon: 'date', onPress: jest.fn() },
          { key: 'teams', label: 'Teams', icon: 'team', onPress: teams },
        ]}
      />,
    );
    expect(screen.getByRole('button', { name: 'Events', selected: true })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Teams', selected: false })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Teams' }));
    expect(teams).toHaveBeenCalledTimes(1);
  });

  test('is named Main by default', async () => {
    await render(<SideNavigation items={[{ key: 'events', label: 'Events' }]} />);
    expect(screen.getByLabelText('Main')).toBeTruthy();
  });
});
