import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { SideNavigation } from '../SideNavigation/SideNavigation';
import { variantsSnapshot } from '../snapshot';
import { Text } from '../Text/Text';
import { Sheet, type SheetProps } from './Sheet';

function Demo({ title, description, children, side }: Pick<SheetProps, 'title' | 'description' | 'children' | 'side'>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Open</Button>
      <Sheet
        title={title}
        description={description}
        side={side}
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
  render: ({ title, description, children, side }) => <Demo title={title} description={description} children={children} side={side} />,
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

// Side navigation on a phone: a tournament's places, opened from a menu button (0157).
export const Start: Story = {
  args: {
    side: 'start',
    title: 'Summer Sand Classic',
    description: 'East End Volleyball',
    children: (
      <SideNavigation
        label="Tournament"
        value="home"
        items={[
          { key: 'home', label: 'Tournament Home', icon: 'favorite', href: '#home' },
          {
            key: 'events',
            label: 'Events',
            icon: 'date',
            items: [
              {
                key: 'mens-open',
                label: 'Men’s Open',
                items: [
                  { key: 'mens-pools', label: 'Pools', href: '#mens-pools' },
                  { key: 'mens-bracket', label: 'Bracket', href: '#mens-bracket' },
                ],
              },
            ],
          },
          { key: 'teams', label: 'Teams', icon: 'team', href: '#teams' },
        ]}
      />
    ),
  },
  play: async ({ canvas, userEvent }) => {
    const opener = canvas.getByRole('button', { name: 'Open' });
    await userEvent.click(opener);
    const sheet = page().getByRole('dialog', { name: 'Summer Sand Classic' });
    // Docked to the start edge at full height, with scrim beside it to press.
    await waitFor(() => expect(sheet.getBoundingClientRect().left).toBe(0));
    const box = sheet.getBoundingClientRect();
    await expect(box.top).toBe(0);
    await expect(box.height).toBe(window.innerHeight);
    await expect(box.width).toBeLessThan(window.innerWidth);
    // Opening levels leaves the panel where it is.
    await userEvent.click(within(sheet).getByRole('button', { name: 'Events' }));
    await userEvent.click(within(sheet).getByRole('button', { name: 'Men’s Open' }));
    await expect(within(sheet).getByRole('link', { name: 'Bracket' })).toBeVisible();
    await expect(sheet.getBoundingClientRect().height).toBe(box.height);
    await userEvent.pointer({ keys: '[MouseLeft]', target: sheet, coords: { clientX: box.right + 1, clientY: 1 } });
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await expect(opener).toHaveFocus();
  },
};

// Both sides in the one snapshot 0019 allows. They don't overlap at Chromatic's
// width; the bottom one opens last, so its scrim covers the other. Apps never
// open a Sheet over a Sheet. The page is given a height because an open
// <dialog> takes none.
export const Variants: Story = {
  parameters: variantsSnapshot,
  render: ({ title, description, children, onOpenChange }) => {
    const shared = { title, description, open: true, onOpenChange, actions: <Button>Done</Button> };
    return (
      <div style={{ blockSize: '40rem' }}>
        <Sheet {...shared} side="start">
          {children}
        </Sheet>
        <Sheet {...shared}>{children}</Sheet>
      </div>
    );
  },
};
