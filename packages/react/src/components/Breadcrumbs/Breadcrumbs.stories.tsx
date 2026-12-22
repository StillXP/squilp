import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { variantsSnapshot } from '../snapshot';
import { Breadcrumbs } from './Breadcrumbs';

const onPress = fn();
const openPlayoffs = fn();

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

export const Siblings: Story = {
  args: {
    items: [
      { label: 'Summer Sand Classic', href: '#event' },
      { label: 'Men’s Open', href: '#division' },
      {
        label: 'Pools',
        siblings: [
          { key: 'pools', label: 'Pools', href: '#pools', current: true },
          { key: 'playoffs', label: 'Playoffs', href: '#playoffs', onPress: openPlayoffs },
        ],
      },
    ],
  },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Pools' });
    await expect(trigger).toHaveAttribute('aria-current', 'page');
    await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    await expect(canvas.queryByRole('menu')).toBeNull();
    await userEvent.click(trigger);
    await expect(canvas.getByRole('menu', { name: 'Pages at this level' })).toBeVisible();
    const pools = canvas.getByRole('menuitem', { name: 'Pools' });
    await waitFor(() => expect(pools).toHaveFocus());
    await expect(pools).toHaveAttribute('aria-current', 'page');
    const playoffs = canvas.getByRole('menuitem', { name: 'Playoffs' });
    await expect(playoffs).not.toHaveAttribute('aria-current');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(openPlayoffs).toHaveBeenCalledTimes(1);
    // onPress routes in place of the link.
    await expect(window.location.hash).not.toBe('#playoffs');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(canvas.queryByRole('menu')).toBeNull();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: (args) => (
    <>
      <Breadcrumbs {...args} />
      <Breadcrumbs {...args} label="With siblings" items={Siblings.args?.items ?? []} />
    </>
  ),
};
