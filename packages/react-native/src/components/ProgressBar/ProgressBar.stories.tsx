import type { Meta, StoryObj } from '@storybook/react-native';
import { ProgressBar } from './ProgressBar';

const meta = {
  title: 'Feedback/ProgressBar',
  component: ProgressBar,
  args: { label: 'Uploading roster', value: 40 },
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Formatted: Story = {
  args: { label: 'Matches played', value: 3, max: 8, formatValue: (value: number, max: number) => `${value} of ${max} matches`, description: 'Pool play, Saturday.' },
};
