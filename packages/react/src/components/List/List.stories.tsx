import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { Avatar } from '../Avatar/Avatar';
import { Badge } from '../Badge/Badge';
import { variantsSnapshot } from '../snapshot';
import { List } from './List';

const meta = {
  title: 'Data display/List',
  component: List,
  args: {
    label: "Saturday's matches",
    items: [
      { key: '1', title: 'Sand Sharks vs Dig Deep', description: 'Court 1 · 9:00', leading: <Avatar name="Sand Sharks" decorative />, trailing: <Badge tone="success">Final</Badge> },
      { key: '2', title: 'Block Party vs Ace Ventura', description: 'Court 2 · 9:00', leading: <Avatar name="Block Party" decorative /> },
      { key: '3', title: 'Net Gains vs Side Out', description: 'Court 1 · 10:00', leading: <Avatar name="Net Gains" decorative /> },
    ],
  },
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('list', { name: "Saturday's matches" })).toBeVisible();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
    await expect(canvas.queryByRole('button')).toBeNull();
  },
};

const onPress = fn();

export const Pressable: Story = {
  args: {
    items: [
      { key: '1', title: 'Sand Sharks vs Dig Deep', description: 'Court 1 · 9:00', onPress },
      { key: '2', title: 'Block Party vs Ace Ventura', description: 'Court 2 · 9:00', href: '#match-2' },
      { key: '3', title: 'Net Gains vs Side Out', description: 'Not scheduled yet', onPress, disabled: true },
    ],
  },
  play: async ({ canvas }) => {
    const first = canvas.getByRole('button', { name: /Sand Sharks vs Dig Deep/ });
    await userEvent.click(first);
    await expect(onPress).toHaveBeenCalledTimes(1);
    await expect(canvas.getByRole('link', { name: /Block Party vs Ace Ventura/ })).toHaveAttribute('href', '#match-2');
    await expect(canvas.getByRole('button', { name: /Net Gains/ })).toBeDisabled();
    // The pressed row keeps focus; Tab moves to the link.
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: /Block Party/ })).toHaveFocus();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
};
