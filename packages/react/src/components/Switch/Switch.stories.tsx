import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { Switch } from './Switch';

const meta = {
  title: 'Inputs/Switch',
  component: Switch,
  args: { label: 'Show scores live', onCheckedChange: fn() },
  decorators: [(Story) => <div style={{ maxInlineSize: 'var(--squilp-size-overlay-sm)' }}>{Story()}</div>],
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const control = canvas.getByRole('switch', { name: 'Show scores live' });
    await expect(control).not.toBeChecked();
    // The label switches it too.
    await userEvent.click(canvas.getByText('Show scores live'));
    await expect(control).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(true);
    // Space, from the keyboard.
    await userEvent.keyboard(' ');
    await expect(control).not.toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(false);
  },
};

export const WithDescription: Story = {
  args: { description: 'Scores update as each rally ends.', defaultChecked: true },
  play: async ({ canvas }) => {
    const control = canvas.getByRole('switch', { name: 'Show scores live' });
    await expect(control).toBeChecked();
    await expect(control).toHaveAccessibleDescription('Scores update as each rally ends.');
  },
};

export const Controlled: Story = {
  render: function Render(args) {
    const [on, setOn] = useState(false);
    return (
      <Stack gap="sm">
        <Switch {...args} checked={on} onCheckedChange={setOn} />
        <p>Live scores are {on ? 'on' : 'off'}.</p>
      </Stack>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('switch', { name: 'Show scores live' }));
    await expect(canvas.getByText('Live scores are on.')).toBeVisible();
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultChecked: true },
  play: async ({ args, canvas, userEvent }) => {
    const control = canvas.getByRole('switch', { name: 'Show scores live' });
    await expect(control).toBeDisabled();
    await userEvent.click(canvas.getByText('Show scores live'));
    await expect(args.onCheckedChange).not.toHaveBeenCalled();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="md">
      <Switch label="Off" />
      <Switch label="On" defaultChecked />
      <Switch label="With a description" description="Scores update as each rally ends." />
      <Switch label="Disabled" disabled />
      <Switch label="Disabled and on" disabled defaultChecked />
    </Stack>
  ),
};
