import type { Meta, StoryObj } from '@storybook/react-native';
import { Slider } from './Slider';

const meta = {
  title: 'Inputs/Slider',
  component: Slider,
  args: { label: 'Points to win a set', min: 15, max: 25, defaultValue: 21 },
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Formatted: Story = {
  args: {
    label: 'Break between matches',
    min: 0,
    max: 30,
    step: 5,
    defaultValue: 15,
    formatValue: (minutes: number) => `${minutes} minutes`,
    description: 'Teams warm up during the break.',
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};
