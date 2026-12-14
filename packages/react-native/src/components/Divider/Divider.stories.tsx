import { dividerOrientations } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Divider } from './Divider';

const meta = {
  title: 'Data display/Divider',
  component: Divider,
  argTypes: {
    orientation: { control: 'select', options: dividerOrientations },
  },
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
};
