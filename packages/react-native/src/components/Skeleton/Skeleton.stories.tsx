import { iconSizes, skeletonShapes } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Skeleton } from './Skeleton';

const meta = {
  title: 'Feedback/Skeleton',
  component: Skeleton,
  argTypes: {
    shape: { control: 'select', options: skeletonShapes },
    size: { control: 'select', options: iconSizes },
  },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { lines: 3 } };

export const Circle: Story = { args: { shape: 'circle' } };
