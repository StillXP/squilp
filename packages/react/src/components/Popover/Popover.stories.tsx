import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { Button } from '../Button/Button';
import { Heading } from '../Heading/Heading';
import { IconButton } from '../IconButton/IconButton';
import { Link } from '../Link/Link';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { Popover } from './Popover';

const content = (
  <Stack gap="xs">
    <Heading level={3}>Pool A, court 2</Heading>
    <Text color="muted">Saturday, 9:00. Sand Sharks against Block Party.</Text>
    <Link href="#match" variant="standalone">
      View the match
    </Link>
  </Stack>
);

const meta = {
  title: 'Overlays/Popover',
  component: Popover,
  args: { label: 'Match details', trigger: <Button variant="secondary">Details</Button>, children: content },
  decorators: [(Story) => <div style={{ minBlockSize: '16rem' }}>{Story()}</div>],
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { onOpenChange: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Details' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    const dialog = await canvas.findByRole('dialog', { name: 'Match details' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(dialog).toHaveFocus());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);
    // Tab reaches its content; Escape closes it and returns focus.
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'View the match' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
  },
};

export const IconTrigger: Story = {
  args: { trigger: <IconButton icon="info" label="Match details" /> },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Match details' });
    await userEvent.click(trigger);
    await expect(await canvas.findByRole('dialog', { name: 'Match details' })).toBeVisible();
    await userEvent.click(trigger);
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
  },
};

// A press outside closes it: the browser's light dismiss, which only real
// presses trigger, so this story has no play function.
export const PressOutside: Story = {};

function Controlled() {
  const [open, setOpen] = useState(false);
  return (
    <Stack gap="md">
      <Text>{open ? 'Open' : 'Closed'}</Text>
      <Popover label="Match details" open={open} onOpenChange={setOpen} trigger={<Button variant="secondary">Details</Button>}>
        <Stack gap="sm">
          <Text>Close it from inside.</Text>
          <Button onPress={() => setOpen(false)}>Done</Button>
        </Stack>
      </Popover>
    </Stack>
  );
}

export const ControlledOpen: Story = {
  render: () => <Controlled />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Details' }));
    await expect(await canvas.findByText('Open')).toBeVisible();
    await userEvent.click(await canvas.findByRole('button', { name: 'Done' }));
    await expect(await canvas.findByText('Closed')).toBeVisible();
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
  },
};

export const Open: Story = {
  args: { defaultOpen: true },
};
