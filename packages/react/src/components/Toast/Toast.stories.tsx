import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { Button } from '../Button/Button';
import { Stack } from '../Stack/Stack';
import { ToastProvider, useToast } from './Toast';

function Demo({ onUndo }: { onUndo: () => void }) {
  const toast = useToast();
  return (
    <Stack direction="horizontal" gap="sm">
      <Button onPress={() => toast.show({ message: 'Scores sent', tone: 'success' })}>Send scores</Button>
      <Button variant="secondary" onPress={() => toast.show({ message: 'Match removed', action: { label: 'Undo', onPress: onUndo } })}>
        Remove match
      </Button>
      <Button variant="danger" onPress={() => toast.show({ message: 'Scores not sent', tone: 'danger' })}>
        Fail
      </Button>
    </Stack>
  );
}

const meta = {
  title: 'Feedback/Toast',
  component: ToastProvider,
  args: { children: null },
  render: (_args, { args }) => (
    <ToastProvider>
      <Demo onUndo={(args as { onUndo?: () => void }).onUndo ?? (() => {})} />
    </ToastProvider>
  ),
} satisfies Meta<typeof ToastProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    // The region is there before any toast, so the first one is heard.
    const region = canvas.getByRole('region', { name: 'Notifications' });
    await userEvent.click(canvas.getByRole('button', { name: 'Send scores' }));
    await expect(region).toHaveTextContent('Scores sent');
    // Toasts never take focus.
    await expect(canvas.getByRole('button', { name: 'Send scores' })).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss' }));
    await expect(region).not.toHaveTextContent('Scores sent');
  },
};

export const WithAction: Story = {
  args: { onUndo: fn() } as never,
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Remove match' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }));
    await expect((args as unknown as { onUndo: () => void }).onUndo).toHaveBeenCalledOnce();
    await waitFor(() => expect(canvas.queryByText('Match removed')).toBeNull());
  },
};

export const Interrupting: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Fail' }));
    await expect(canvas.getByRole('alert')).toHaveTextContent('Scores not sent');
  },
};

export const Limit: Story = {
  play: async ({ canvas, userEvent }) => {
    for (let count = 0; count < 4; count += 1) await userEvent.click(canvas.getByRole('button', { name: 'Send scores' }));
    // At most three at once.
    await expect(canvas.getAllByText('Scores sent')).toHaveLength(3);
  },
};
