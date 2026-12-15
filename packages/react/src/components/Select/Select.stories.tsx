import { selectSizes } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { Select } from './Select';

const courts = [
  { value: 'c1', label: 'Court 1' },
  { value: 'c2', label: 'Court 2' },
  { value: 'c3', label: 'Court 3', disabled: true },
  { value: 'c4', label: 'Court 4' },
  { value: 'c5', label: 'Court 5' },
  { value: 'c6', label: 'Court 6' },
];

const meta = {
  title: 'Inputs/Select',
  component: Select,
  args: { label: 'Court', options: courts, placeholder: 'Choose a court', onValueChange: fn() },
  argTypes: { size: { control: 'inline-radio', options: selectSizes } },
  decorators: [(Story) => <div style={{ maxInlineSize: '24rem' }}>{Story()}</div>],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    // The browser's select, named by the label, starting on the placeholder.
    const field = canvas.getByRole('combobox', { name: 'Court' });
    await expect(field).toHaveDisplayValue('Choose a court');
    await userEvent.selectOptions(field, 'Court 2');
    await expect(field).toHaveValue('c2');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('c2');
    await expect(canvas.getByRole('option', { name: 'Court 3' })).toBeDisabled();
  },
};

export const Required: Story = {
  args: { required: true, description: 'Where the match is played.' },
  play: async ({ canvas }) => {
    // Once required, the placeholder cannot be chosen again.
    const field = canvas.getByRole('combobox', { name: 'Court' });
    await expect(field).toBeRequired();
    await expect(field).toHaveAccessibleDescription('Where the match is played.');
    await expect(canvas.getByRole('option', { name: 'Choose a court' })).toBeDisabled();
  },
};

export const WithError: Story = {
  args: { required: true, error: 'Choose a court for the match.' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('combobox', { name: 'Court' });
    await expect(field).toBeInvalid();
    await expect(field).toHaveAccessibleDescription('Choose a court for the match.');
  },
};

export const Controlled: Story = {
  render: function Render(args) {
    const [court, setCourt] = useState('c4');
    return (
      <Stack gap="sm">
        <Select {...args} value={court} onValueChange={setCourt} />
        <p>Chosen: {court}</p>
      </Stack>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Court' });
    await expect(field).toHaveValue('c4');
    await userEvent.selectOptions(field, 'c6');
    await expect(canvas.getByText('Chosen: c6')).toBeVisible();
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'c1' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Court' })).toBeDisabled();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="lg">
      {selectSizes.map((size) => (
        <Select key={size} label={`Court, ${size}`} size={size} options={courts} placeholder="Choose a court" />
      ))}
      <Select label="Division" description="As on the entry form." options={[{ value: 'open', label: 'Open' }, { value: 'aa', label: 'AA' }]} defaultValue="open" />
      <Select label="Court" required options={courts} error="Choose a court for the match." />
      <Select label="Court" disabled options={courts} defaultValue="c1" />
    </Stack>
  ),
};
