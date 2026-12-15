import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { variantsSnapshot } from '../snapshot';
import { Pagination } from './Pagination';

const meta = {
  title: 'Navigation/Pagination',
  component: Pagination,
  args: { count: 20, onValueChange: fn() },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Pagination' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByRole('button', { name: /Previous/ })).toBeDisabled();
    await userEvent.click(canvas.getByRole('button', { name: /Next/ }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(2);
    await expect(canvas.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
    await userEvent.click(canvas.getByRole('button', { name: 'Page 20' }));
    await expect(canvas.getByRole('button', { name: /Next/ })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Page 16' })).toBeVisible();
  },
};

export const Links: Story = {
  args: { defaultValue: 10, href: (page: number) => `#results-${page}` },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Page 9' })).toHaveAttribute('href', '#results-9');
    await expect(canvas.getByRole('link', { name: 'Page 10' })).toHaveAttribute('aria-current', 'page');
    await userEvent.click(canvas.getByRole('link', { name: /Next/ }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(11);
  },
};

export const Few: Story = {
  args: { count: 3, defaultValue: 2 },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('button', { name: /^Page/ })).toHaveLength(3);
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  args: { defaultValue: 10 },
};
