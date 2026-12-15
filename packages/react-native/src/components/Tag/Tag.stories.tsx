import { badgeSizes, badgeTones } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Tag } from './Tag';

const meta = {
  title: 'Data display/Tag',
  component: Tag,
  args: { children: 'Division 1' },
  argTypes: {
    tone: { control: 'select', options: badgeTones },
    size: { control: 'select', options: badgeSizes },
  },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Removable: Story = {
  args: { onRemove: () => {} },
};
