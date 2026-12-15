import type { Meta, StoryObj } from '@storybook/react-native';
import { List } from './List';

const meta = {
  title: 'Data display/List',
  component: List,
  args: {
    label: "Saturday's matches",
    items: [
      { key: '1', title: 'Sand Sharks vs Dig Deep', description: 'Court 1 · 9:00', onPress: () => {} },
      { key: '2', title: 'Block Party vs Ace Ventura', description: 'Court 2 · 9:00', onPress: () => {} },
    ],
  },
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
