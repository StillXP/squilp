import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { variantsSnapshot } from '../snapshot';
import { TopAppBar } from './TopAppBar';

const meta = {
  title: 'Navigation/Top app bar',
  component: TopAppBar,
  args: { title: 'Pool A' },
} satisfies Meta<typeof TopAppBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { onBack: fn() },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Pool A' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Back' }));
    await expect(args.onBack).toHaveBeenCalledOnce();
  },
};

export const Actions: Story = {
  args: {
    onBack: fn(),
    actions: [
      { key: 'share', icon: 'share', label: 'Share pool', onPress: fn() },
      { key: 'edit', icon: 'edit', label: 'Edit pool', onPress: fn() },
    ],
    menu: [
      { key: 'print', label: 'Print schedule', icon: 'download', onPress: fn() },
      { key: 'delete', label: 'Delete pool', icon: 'remove', danger: true, onPress: fn() },
    ],
  },
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Share pool' }));
    await expect(args.actions?.[0]?.onPress).toHaveBeenCalledOnce();
    await userEvent.click(canvas.getByRole('button', { name: 'More actions' }));
    const menu = within(canvasElement.ownerDocument.body).getByRole('menu', { name: 'More actions' });
    await userEvent.click(within(menu).getByRole('menuitem', { name: 'Delete pool' }));
    await expect(args.menu?.[1]?.onPress).toHaveBeenCalledOnce();
  },
};

export const TopLevel: Story = {
  args: { title: 'Events', headingLevel: 2 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 2, name: 'Events' })).toBeVisible();
    await expect(canvas.queryByRole('button')).toBeNull();
  },
};

export const LongTitle: Story = {
  args: { title: 'Summer Sand Classic, mixed doubles, pool A, court 3', onBack: fn(), actions: [{ key: 'share', icon: 'share', label: 'Share pool' }] },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  args: { onBack: fn(), actions: [{ key: 'share', icon: 'share', label: 'Share pool' }], menu: [{ key: 'delete', label: 'Delete pool', danger: true }] },
};
