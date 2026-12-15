import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { variantsSnapshot } from '../snapshot';
import { SideNavigation } from './SideNavigation';

const meta = {
  title: 'Navigation/Side navigation',
  component: SideNavigation,
  args: {
    value: 'events',
    items: [
      { key: 'events', label: 'Events', icon: 'date', href: '#events' },
      { key: 'teams', label: 'Teams', icon: 'team', href: '#teams' },
      { key: 'players', label: 'Players', icon: 'person', href: '#players' },
      { key: 'settings', label: 'Settings', icon: 'settings', href: '#settings' },
    ],
  },
  decorators: [(Story) => <div style={{ inlineSize: '16rem' }}>{Story()}</div>],
} satisfies Meta<typeof SideNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Events' })).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByRole('link', { name: 'Teams' })).not.toHaveAttribute('aria-current');
    await expect(canvas.getByRole('link', { name: 'Teams' })).toHaveAttribute('href', '#teams');
  },
};

export const Routed: Story = {
  args: {
    value: 'teams',
    items: [
      { key: 'teams', label: 'Teams', icon: 'team', href: '#teams', onPress: fn() },
      { key: 'events', label: 'Events', icon: 'date', href: '#events', onPress: fn() },
    ],
  },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('link', { name: 'Events' }));
    await expect(args.items[1]?.onPress).toHaveBeenCalledOnce();
  },
};

export const Buttons: Story = {
  args: {
    value: 'a',
    label: 'Divisions',
    items: [
      { key: 'a', label: 'Division A', onPress: fn() },
      { key: 'b', label: 'Division B', onPress: fn() },
    ],
  },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Divisions' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Division B' }));
    await expect(args.items[1]?.onPress).toHaveBeenCalledOnce();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
};
