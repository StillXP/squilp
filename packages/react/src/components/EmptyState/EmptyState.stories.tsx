import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Button } from '../Button/Button';
import { variantsSnapshot } from '../snapshot';
import { EmptyState } from './EmptyState';

const meta = {
  title: 'Data display/Empty state',
  component: EmptyState,
  args: { title: 'No matches yet', description: 'The schedule is published on Friday.', icon: 'date' },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 2, name: 'No matches yet' })).toBeVisible();
    await expect(canvas.getByText('The schedule is published on Friday.')).toBeVisible();
  },
};

export const WithAction: Story = {
  args: { title: 'No teams in this division', description: 'Add the first team to start the pool.', icon: 'team', action: <Button>Add a team</Button>, headingLevel: 3 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 3 })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Add a team' })).toBeVisible();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  args: { action: <Button variant="secondary">Refresh</Button> },
};
