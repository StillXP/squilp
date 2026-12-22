import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent } from 'storybook/test';
import { Button } from '../Button/Button';
import { variantsSnapshot } from '../snapshot';
import { SideNavigation, type SideNavigationProps } from './SideNavigation';

// Stand-ins for a tournament's photo and logo, so the stories need no network.
const photo = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 128"><rect width="256" height="128" fill="#2b7fb8"/><path d="M0 128V40l120 88z" fill="#d9b48a"/></svg>')}`;
const logo = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#fff"/><path d="M8 10l12 22 12-22" fill="none" stroke="#2b7fb8" stroke-width="5"/></svg>')}`;

const tournament: SideNavigationProps['items'] = [
  { key: 'home', label: 'Tournament home', icon: 'favorite', href: '#home' },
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
      { key: 'womens-open', label: 'Women’s Open', items: [{ key: 'womens-pools', label: 'Pools', href: '#womens-pools' }] },
    ],
  },
  { key: 'teams', label: 'Teams', icon: 'team', href: '#teams' },
  { key: 'settings', label: 'Settings', icon: 'settings', href: '#settings' },
];

const header = { title: 'Summer Sand Classic', description: 'East End Volleyball', image: photo, avatar: logo };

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

export const Levels: Story = {
  args: { items: tournament, value: 'mens-pools' },
  play: async ({ canvas }) => {
    const events = canvas.getByRole('button', { name: 'Events' });
    const mens = canvas.getByRole('button', { name: 'Men’s Open' });
    // The levels above the current page start open, and only the page is marked.
    await expect(events).toHaveAttribute('aria-expanded', 'true');
    await expect(mens).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('button', { name: 'Women’s Open' })).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.getByRole('link', { name: 'Pools' })).toHaveAttribute('aria-current', 'page');
    await expect(events).not.toHaveAttribute('aria-current');

    // Closing a level marks the place that holds the page.
    await userEvent.click(mens);
    await expect(canvas.queryByRole('link', { name: 'Pools' })).toBeNull();
    await expect(mens).toHaveAttribute('aria-current', 'true');
    await userEvent.click(events);
    await expect(events).toHaveAttribute('aria-current', 'true');
    await expect(canvas.queryByRole('button', { name: 'Men’s Open' })).toBeNull();

    // The keyboard opens them again.
    events.focus();
    await userEvent.keyboard('{Enter}');
    await expect(mens).toBeVisible();
    mens.focus();
    await userEvent.keyboard(' ');
    await expect(canvas.getByRole('link', { name: 'Pools' })).toBeVisible();
    await expect(mens).not.toHaveAttribute('aria-current');
  },
};

function Router(props: SideNavigationProps) {
  const [value, setValue] = useState('teams');
  return (
    <>
      <SideNavigation {...props} value={value} />
      <Button onPress={() => setValue('womens-pools')}>Go to the Women’s Open pools</Button>
    </>
  );
}

export const OpensToTheCurrentPlace: Story = {
  args: { items: tournament },
  render: (args) => <Router {...args} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Events' })).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(canvas.getByRole('button', { name: 'Go to the Women’s Open pools' }));
    await expect(canvas.getByRole('link', { name: 'Pools' })).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByRole('button', { name: 'Men’s Open' })).toHaveAttribute('aria-expanded', 'false');
  },
};

export const WithHeader: Story = {
  args: { items: tournament, value: 'mens-pools', header },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Summer Sand Classic')).toBeVisible();
    await expect(canvas.getByText('East End Volleyball')).toBeVisible();
    // The pictures say nothing the words do not.
    await expect(canvas.queryByRole('img')).toBeNull();
  },
};

export const HeaderWithoutPictures: Story = {
  args: { items: tournament, value: 'home', header: { title: 'Summer Sand Classic' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('SS')).toBeVisible();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: (args) => (
    <div style={{ display: 'grid', gap: '2rem' }}>
      <SideNavigation {...args} />
      <SideNavigation label="Tournament" items={tournament} value="mens-pools" header={header} />
      <SideNavigation label="Without icons" items={tournament.map((item) => ({ ...item, icon: undefined }))} value="mens-pools" />
    </div>
  ),
};
