import { radioGroupDirections } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { RadioGroup } from './RadioGroup';

const divisions = [
  { value: 'open', label: 'Open', description: 'Any level.' },
  { value: 'aa', label: 'AA' },
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B', disabled: true },
];

const meta = {
  title: 'Inputs/RadioGroup',
  component: RadioGroup,
  args: { label: 'Division', options: divisions, onValueChange: fn() },
  argTypes: { direction: { control: 'inline-radio', options: radioGroupDirections } },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Division' });
    await expect(group).toBeVisible();
    await userEvent.click(canvas.getByText('AA'));
    await expect(canvas.getByRole('radio', { name: 'AA' })).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith('aa');
    // Arrow keys move and choose, skipping the disabled option.
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('radio', { name: 'A' })).toBeChecked();
    await expect(canvas.getByRole('radio', { name: 'A' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('radio', { name: 'Open' })).toBeChecked();
    await expect(canvas.getByRole('radio', { name: 'B' })).toBeDisabled();
    await expect(canvas.getByRole('radio', { name: 'Open' })).toHaveAccessibleDescription('Any level.');
  },
};

export const WithError: Story = {
  args: { required: true, description: 'As on the entry form.', error: 'Choose a division.' },
  play: async ({ canvas }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Division' });
    await expect(group).toHaveAttribute('aria-required', 'true');
    await expect(group).toHaveAttribute('aria-invalid', 'true');
    await expect(group).toHaveAccessibleDescription('As on the entry form. Choose a division.');
  },
};

export const Horizontal: Story = {
  args: { label: 'Serves first', direction: 'horizontal', options: [{ value: 'home', label: 'Home' }, { value: 'away', label: 'Away' }], defaultValue: 'home' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: 'Home' })).toBeChecked();
  },
};

export const InAForm: Story = {
  render: function Render(args) {
    const [sent, setSent] = useState('nothing');
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSent(String(new FormData(event.currentTarget).get('division') ?? 'nothing'));
        }}
      >
        <Stack gap="sm">
          <RadioGroup {...args} name="division" defaultValue="a" />
          <button type="submit">Send</button>
          <p>Sent: {sent}</p>
        </Stack>
      </form>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
    await expect(canvas.getByText('Sent: a')).toBeVisible();
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'open' },
  play: async ({ canvas }) => {
    for (const radio of canvas.getAllByRole('radio')) await expect(radio).toBeDisabled();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="lg">
      <RadioGroup label="Division" options={divisions} defaultValue="open" />
      <RadioGroup label="Serves first" direction="horizontal" options={[{ value: 'home', label: 'Home' }, { value: 'away', label: 'Away' }]} defaultValue="away" />
      <RadioGroup label="Division" required description="As on the entry form." options={divisions} error="Choose a division." />
      <RadioGroup label="Division" disabled options={divisions} defaultValue="aa" />
    </Stack>
  ),
};
