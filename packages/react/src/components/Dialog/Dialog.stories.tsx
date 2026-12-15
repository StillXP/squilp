import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { Text } from '../Text/Text';
import { Dialog, type DialogProps } from './Dialog';

function Demo(props: Omit<DialogProps, 'open' | 'onOpenChange'> & { onConfirm?: () => void }) {
  const [open, setOpen] = useState(false);
  const { onConfirm, ...rest } = props;
  return (
    <>
      <Button onPress={() => setOpen(true)}>Open</Button>
      <Dialog
        {...rest}
        open={open}
        onOpenChange={setOpen}
        actions={
          <>
            <Button variant="secondary" onPress={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              variant={rest.role === 'alertdialog' ? 'danger' : 'primary'}
              onPress={() => {
                onConfirm?.();
                setOpen(false);
              }}
            >
              {rest.role === 'alertdialog' ? 'Remove' : 'Save'}
            </Button>
          </>
        }
      />
    </>
  );
}

const meta = {
  title: 'Overlays/Dialog',
  component: Dialog,
  args: { title: 'Edit match', open: false, onOpenChange: fn() },
  render: (args) => {
    const { title, description, role, size, children, onConfirm } = args as DialogProps & { onConfirm?: () => void };
    return <Demo title={title} description={description} role={role} size={size} children={children} onConfirm={onConfirm} />;
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

const page = () => within(document.body);

export const Default: Story = {
  args: { description: 'Change the court or the start time.', children: <Text>Court 2 at 10:30.</Text> },
  play: async ({ canvas, userEvent }) => {
    const opener = canvas.getByRole('button', { name: 'Open' });
    await userEvent.click(opener);
    const dialog = page().getByRole('dialog', { name: 'Edit match' });
    await expect(dialog).toHaveAccessibleDescription('Change the court or the start time.');
    // Focus moves into it, and Escape closes it and returns focus.
    await expect(dialog).toContainElement(document.activeElement as HTMLElement);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await expect(opener).toHaveFocus();
  },
};

export const Close: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
    await userEvent.click(page().getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
  },
};

export const Scrim: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
    const dialog = page().getByRole('dialog');
    // A press on the dialog element itself is a press on its scrim.
    await userEvent.pointer({ keys: '[MouseLeft]', target: dialog, coords: { clientX: 1, clientY: 1 } });
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
  },
};

export const AlertDialog: Story = {
  args: { title: 'Remove this match?', description: 'Its scores go too.', role: 'alertdialog', size: 'sm', onConfirm: fn() } as never,
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
    const dialog = page().getByRole('alertdialog', { name: 'Remove this match?' });
    await userEvent.pointer({ keys: '[MouseLeft]', target: dialog, coords: { clientX: 1, clientY: 1 } });
    await expect(dialog).toHaveAttribute('open');
    await userEvent.click(page().getByRole('button', { name: 'Remove' }));
    await expect((args as unknown as { onConfirm: () => void }).onConfirm).toHaveBeenCalledOnce();
    await waitFor(() => expect(page().queryByRole('alertdialog')).toBeNull());
  },
};
