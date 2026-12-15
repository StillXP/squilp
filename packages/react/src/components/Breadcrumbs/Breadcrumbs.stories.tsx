import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { variantsSnapshot } from '../snapshot';
import { Breadcrumbs } from './Breadcrumbs';

const onPress = fn();

const meta = {
  title: 'Navigation/Breadcrumbs',
  component: Breadcrumbs,
  args: {
    items: [
      { label: 'Events', href: '#events' },
      { label: 'Summer Sand Classic', href: '#event', onPress },
      { label: 'Pool A' },
    ],
  },
} satisfies Meta<typeof Breadcrumbs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Breadcrumbs' });
    await expect(nav).toBeVisible();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
    await expect(canvas.getByRole('link', { name: 'Events' })).toHaveAttribute('href', '#events');
    await expect(canvas.queryByRole('link', { name: 'Pool A' })).toBeNull();
    await expect(canvas.getByText('Pool A')).toHaveAttribute('aria-current', 'page');
    await userEvent.click(canvas.getByRole('link', { name: 'Summer Sand Classic' }));
    await expect(onPress).toHaveBeenCalledTimes(1);
  },
};

export const Named: Story = {
  args: { label: 'Event path' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Event path' })).toBeVisible();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
};
