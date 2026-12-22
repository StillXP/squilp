import type { Meta, StoryObj } from '@storybook/react-native';
import { IconButton } from '../IconButton/IconButton';
import { Menu } from './Menu';

const meta = {
  title: 'Navigation/Menu',
  component: Menu,
  args: {
    label: 'Match actions',
    trigger: <IconButton icon="more" label="Match actions" />,
    items: [
      { key: 'edit', label: 'Edit match', icon: 'edit', onPress: () => {} },
      { key: 'share', label: 'Share', icon: 'share', onPress: () => {} },
      { key: 'delete', label: 'Delete match', icon: 'remove', onPress: () => {}, danger: true },
    ],
  },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Current: Story = {
  args: {
    label: 'Stages',
    items: [
      { key: 'pools', label: 'Pools', onPress: () => {}, current: true },
      { key: 'playoffs', label: 'Playoffs', onPress: () => {} },
    ],
  },
};
