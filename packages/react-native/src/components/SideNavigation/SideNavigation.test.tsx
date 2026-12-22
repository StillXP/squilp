import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SideNavigation, type SideNavigationProps } from './SideNavigation.js';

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

  const tournament: SideNavigationProps['items'] = [
    {
      key: 'events',
      label: 'Events',
      icon: 'date',
      items: [
        { key: 'mens-open', label: 'Men’s Open', items: [{ key: 'mens-pools', label: 'Pools' }] },
        { key: 'womens-open', label: 'Women’s Open', items: [{ key: 'womens-bracket', label: 'Bracket' }] },
      ],
    },
    { key: 'teams', label: 'Teams', icon: 'team' },
  ];

  test('opens the levels above the current place, and marks the place that holds it when closed', async () => {
    await render(<SideNavigation items={tournament} value="mens-pools" />);
    expect(screen.getByRole('button', { name: 'Pools', selected: true })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Events', expanded: true, selected: false })).toBeTruthy();
    expect(screen.queryByText('Bracket')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Events' }));
    expect(screen.queryByText('Pools')).toBeNull();
    expect(screen.getByRole('button', { name: 'Events', expanded: false, selected: true })).toBeTruthy();
  });

  test('opens the levels above a new current place', async () => {
    const { rerender } = await render(<SideNavigation items={tournament} value="teams" />);
    expect(screen.queryByText('Women’s Open')).toBeNull();
    await rerender(<SideNavigation items={tournament} value="womens-bracket" />);
    expect(screen.getByRole('button', { name: 'Bracket', selected: true })).toBeTruthy();
  });

  test('shows the header, with its pictures hidden from screen readers', async () => {
    await render(<SideNavigation items={tournament} header={{ title: 'Summer Sand Classic', description: 'East End Volleyball', image: 'https://example.com/beach.png' }} />);
    expect(screen.getByText('Summer Sand Classic')).toBeTruthy();
    expect(screen.getByText('East End Volleyball')).toBeTruthy();
    expect(screen.queryByTestId('side-navigation-image')).toBeNull();
    expect(screen.getByTestId('side-navigation-image', { includeHiddenElements: true })).toBeTruthy();
  });
});
