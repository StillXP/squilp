import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { Stack } from '../Stack/Stack';
import { Tooltip } from './Tooltip';

const meta = {
  title: 'Feedback/Tooltip',
  component: Tooltip,
  args: { content: 'Edit match', children: <IconButton icon="edit" label="Edit" /> },
  decorators: [(Story) => <div style={{ paddingBlock: 'var(--squilp-space-stack-xl)' }}>{Story()}</div>],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Edit' });
    // The button is described by the tooltip.
    await expect(button).toHaveAccessibleDescription('Edit match');
    // Focus shows it; Escape hides it.
    await userEvent.tab();
    await waitFor(() => expect(document.querySelector('[role="tooltip"]')).toBeVisible());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(document.querySelector('[role="tooltip"]')).not.toBeVisible());
  },
};

export const Hover: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('button', { name: 'Edit' }));
    await waitFor(() => expect(document.querySelector('[role="tooltip"]')).toBeVisible());
    await userEvent.unhover(canvas.getByRole('button', { name: 'Edit' }));
    await waitFor(() => expect(document.querySelector('[role="tooltip"]')).not.toBeVisible());
  },
};

export const SameAsName: Story = {
  args: { content: 'Share', children: <IconButton icon="share" label="Share" /> },
  play: async ({ canvas }) => {
    // Words the same as the button's name are not read twice.
    await expect(canvas.getByRole('button', { name: 'Share' })).not.toHaveAttribute('aria-describedby');
  },
};

export const OnButton: Story = {
  render: () => (
    <Stack direction="horizontal" gap="sm">
      <Tooltip content="Sends the scores to both teams">
        <Button>Send scores</Button>
      </Tooltip>
    </Stack>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Send scores' })).toHaveAccessibleDescription('Sends the scores to both teams');
  },
};
