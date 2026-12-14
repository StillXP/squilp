import { badgeSizes, badgeTones, badgeVariants } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Badge } from './Badge';

const meta = {
  title: 'Feedback/Badge',
  component: Badge,
  args: { children: 'Final' },
  argTypes: {
    tone: { control: 'select', options: badgeTones },
    variant: { control: 'select', options: badgeVariants },
    size: { control: 'select', options: badgeSizes },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Live: Story = {
  args: { children: 'Live', tone: 'live', variant: 'solid' },
};
