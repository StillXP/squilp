import { avatarShapes, avatarSizes } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Avatar } from './Avatar';

const meta = {
  title: 'Data display/Avatar',
  component: Avatar,
  args: { name: 'Net Gains VC' },
  argTypes: {
    size: { control: 'select', options: avatarSizes },
    shape: { control: 'select', options: avatarShapes },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Crest: Story = {
  args: { name: 'Spikers', shape: 'square', size: 'lg' },
};
