import type { Meta, StoryObj } from '@storybook/react-native';
import { EmptyState } from './EmptyState';

const meta = {
  title: 'Data display/Empty state',
  component: EmptyState,
  args: { title: 'No matches yet', description: 'The schedule is published on Friday.', icon: 'date' },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
