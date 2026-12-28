import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { variantsSnapshot } from '../snapshot';
import { Menu } from './Menu';

const edit = fn();
const remove = fn();

const meta = {
  title: 'Navigation/Menu',
  component: Menu,
  args: {
    label: 'Match actions',
    trigger: <IconButton icon="more" label="Match actions" />,
    onOpenChange: fn(),
    items: [
      { key: 'edit', label: 'Edit match', icon: 'edit', onPress: edit },
      { key: 'share', label: 'Share', icon: 'share', href: '#share' },
      { key: 'score', label: 'Enter score', icon: 'confirm', disabled: true },
      { key: 'delete', label: 'Delete match', icon: 'remove', onPress: remove, danger: true },
    ],
  },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Match actions' });
    await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const menu = canvas.getByRole('menu', { name: 'Match actions' });
    await waitFor(() => expect(canvas.getByRole('menuitem', { name: 'Edit match' })).toHaveFocus());
    await expect(menu).toBeVisible();
    await userEvent.click(canvas.getByRole('menuitem', { name: 'Edit match' }));
    await expect(edit).toHaveBeenCalledTimes(1);
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  },
};

export const Keyboard: Story = {
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Match actions' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(canvas.getByRole('menuitem', { name: 'Edit match' })).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('menuitem', { name: 'Share' })).toHaveFocus();
    // The disabled item is passed over.
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('menuitem', { name: 'Delete match' })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(canvas.getByRole('menuitem', { name: 'Edit match' })).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(canvas.getByRole('menuitem', { name: 'Delete match' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  },
};

export const Current: Story = {
  args: {
    label: 'Stages',
    items: [
      { key: 'pools', label: 'Pools', href: '#pools', onPress: edit, current: true },
      { key: 'playoffs', label: 'Playoffs', href: '#playoffs' },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('menu')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Match actions' }));
    const pools = canvas.getByRole('menuitem', { name: 'Pools' });
    await expect(pools).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByRole('menuitem', { name: 'Playoffs' })).not.toHaveAttribute('aria-current');
    edit.mockClear();
    await userEvent.click(pools);
    await expect(edit).toHaveBeenCalledTimes(1);
    // onPress routes in place of the link.
    await expect(window.location.hash).not.toBe('#pools');
  },
};

// The browser closes it on a press outside and reports it a moment later. A
// render in between must not open it again.
export const ClosesWhileRendering: Story = {
  render: function Render(args) {
    const [count, setCount] = useState(0);
    return (
      <>
        <Menu {...args} />
        <Button onPress={() => setCount(count + 1)}>{`Rendered ${count}`}</Button>
      </>
    );
  },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Match actions' });
    await userEvent.click(trigger);
    const panel = canvas.getByRole('menu');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'));
    panel.hidePopover();
    canvas.getByRole('button', { name: 'Rendered 0' }).click();
    await canvas.findByText('Rendered 1');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    await expect(panel).not.toBeVisible();
    // It still opens again.
    await userEvent.click(trigger);
    await expect(panel).toBeVisible();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  args: { defaultOpen: true },
};
