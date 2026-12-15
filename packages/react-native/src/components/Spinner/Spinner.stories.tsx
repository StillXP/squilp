import { spinnerColors, spinnerSizes } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Spinner } from './Spinner';

const meta = {
  title: 'Feedback/Spinner',
  component: Spinner,
  argTypes: {
    size: { control: 'select', options: spinnerSizes },
    color: { control: 'select', options: spinnerColors },
  },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Large: Story = {
  args: { label: 'Loading standings', size: 'xl' },
};
