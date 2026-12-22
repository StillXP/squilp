import type { Meta, StoryObj } from '@storybook/react-native';
import { SideNavigation } from './SideNavigation';

const meta = {
  title: 'Navigation/Side navigation',
  component: SideNavigation,
  args: {
    value: 'mens-pools',
    items: [
      { key: 'home', label: 'Tournament home', icon: 'favorite', onPress: () => {} },
      {
        key: 'events',
        label: 'Events',
        icon: 'date',
        items: [
          {
            key: 'mens-open',
            label: 'Men’s Open',
            items: [
              { key: 'mens-pools', label: 'Pools', onPress: () => {} },
              { key: 'mens-bracket', label: 'Bracket', onPress: () => {} },
            ],
          },
          { key: 'womens-open', label: 'Women’s Open', items: [{ key: 'womens-pools', label: 'Pools', onPress: () => {} }] },
        ],
      },
      { key: 'teams', label: 'Teams', icon: 'team', onPress: () => {} },
    ],
  },
} satisfies Meta<typeof SideNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Levels: Story = {};

export const WithHeader: Story = {
  args: { header: { title: 'Summer Sand Classic', description: 'East End Volleyball' } },
};
