import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { Text } from '../Text/Text';
import { Sheet, type SheetProps } from './Sheet';

function Demo({ title, description, children }: Pick<SheetProps, 'title' | 'description' | 'children'>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Open</Button>
      <Sheet
        title={title}
        description={description}
        open={open}
        onOpenChange={setOpen}
        actions={<Button onPress={() => setOpen(false)}>Done</Button>}
      >
        {children}
      </Sheet>
    </>
  );
}

const meta = {
  title: 'Overlays/Sheet',
  component: Sheet,
  args: {
    title: 'Match details',
    description: 'Quarterfinal - W1, Court 2.',
    children: <Text>Winner advances to Semifinal - W5. Loser finishes 5th.</Text>,
    open: false,
    onOpenChange: fn(),
  },
  render: ({ title, description, children }) => <Demo title={title} description={description} children={children} />,
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

const page = () => within(document.body);

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const opener = canvas.getByRole('button', { name: 'Open' });
    await userEvent.click(opener);
    const sheet = page().getByRole('dialog', { name: 'Match details' });
    await expect(sheet).toHaveAccessibleDescription('Quarterfinal - W1, Court 2.');
    await expect(sheet).toContainElement(document.activeElement as HTMLElement);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await expect(opener).toHaveFocus();
  },
};

export const Scrim: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
    const sheet = page().getByRole('dialog');
    // Above the panel is the scrim.
    await userEvent.pointer({ keys: '[MouseLeft]', target: sheet, coords: { clientX: 1, clientY: 1 } });
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
  },
};

export const Actions: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
    await userEvent.click(page().getByRole('button', { name: 'Done' }));
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
  },
};
