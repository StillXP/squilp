import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { Text } from '../Text/Text';
import { variantsSnapshot } from '../snapshot';
import { Tabs } from './Tabs';

const meta = {
  title: 'Navigation/Tabs',
  component: Tabs,
  args: {
    label: 'Days',
    onValueChange: fn(),
    items: [
      { value: 'fri', label: 'Friday', content: <Text>Check-in from 6:00.</Text> },
      { value: 'sat', label: 'Saturday', content: <Text>Pool play on courts 1 to 6.</Text> },
      { value: 'sun', label: 'Sunday', content: <Text>Playoffs from 9:00.</Text> },
      { value: 'mon', label: 'Monday', content: <Text>Rain date.</Text>, disabled: true },
    ],
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('tablist', { name: 'Days' })).toBeVisible();
    await expect(canvas.getByRole('tab', { name: 'Friday' })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('tabpanel', { name: 'Friday' })).toHaveTextContent('Check-in from 6:00.');
    await userEvent.click(canvas.getByRole('tab', { name: 'Sunday' }));
    await expect(canvas.getByRole('tabpanel', { name: 'Sunday' })).toHaveTextContent('Playoffs from 9:00.');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('sun');
  },
};

export const Keyboard: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('tab', { name: 'Friday' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'Saturday' })).toHaveFocus();
    await expect(args.onValueChange).toHaveBeenLastCalledWith('sat');
    // The disabled tab is passed over, and the arrows wrap.
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'Friday' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('tab', { name: 'Sunday' })).toHaveFocus();
    // One tab stop: Tab moves on to the panel.
    await userEvent.tab();
    await expect(canvas.getByRole('tabpanel', { name: 'Sunday' })).toHaveFocus();
  },
};

export const Fitted: Story = {
  args: { fitted: true, defaultValue: 'sat' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('tab', { name: 'Saturday' })).toHaveAttribute('aria-selected', 'true');
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
};
