import { textFieldSizes, textFieldTypes } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { Button } from '../Button/Button';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { TextField } from './TextField';

const meta = {
  title: 'Inputs/Text field',
  component: TextField,
  args: { label: 'Team name', onValueChange: fn() },
  argTypes: {
    type: { control: 'select', options: textFieldTypes },
    size: { control: 'inline-radio', options: textFieldSizes },
  },
  decorators: [(Story) => <div style={{ maxInlineSize: '24rem' }}>{Story()}</div>],
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    // The label names the field; changes come back as text, not events.
    const field = canvas.getByRole('textbox', { name: 'Team name' });
    await userEvent.tab();
    await expect(field).toHaveFocus();
    await userEvent.type(field, 'Lopez');
    await expect(field).toHaveValue('Lopez');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('Lopez');
  },
};

export const Description: Story = {
  args: { label: 'Phone', type: 'tel', autoComplete: 'tel', description: 'We text you when your match is called.' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Phone' });
    await expect(field).toHaveAccessibleDescription('We text you when your match is called.');
    await expect(field).toHaveAttribute('autocomplete', 'tel');
  },
};

export const HiddenLabel: Story = {
  args: { label: 'Seed for Lopez/Reyes', hideLabel: true, type: 'number', defaultValue: '1' },
  play: async ({ canvas }) => {
    // Out of sight, the label still names the field.
    await expect(canvas.getByRole('textbox', { name: 'Seed for Lopez/Reyes' })).toHaveValue('1');
  },
};

export const WithError: Story = {
  args: { label: 'Email', type: 'email', defaultValue: 'lopez@', required: true, error: 'Enter an email address like name@example.com.' },
  play: async ({ canvas }) => {
    // The error is linked to the field, so it is read with it, and the field is invalid and required.
    const field = canvas.getByRole('textbox', { name: 'Email' });
    await expect(field).toBeInvalid();
    await expect(field).toBeRequired();
    await expect(field).toHaveAccessibleDescription('Enter an email address like name@example.com.');
  },
};

export const ErrorAppears: Story = {
  render: function Render(args) {
    const [error, setError] = useState<string>();
    return <TextField {...args} label="Email" type="email" error={error} onBlur={() => setError('Enter an email address like name@example.com.')} />;
  },
  play: async ({ canvas, userEvent }) => {
    // An error that appears on blur is in a live region, so screen readers announce it.
    const field = canvas.getByRole('textbox', { name: 'Email' });
    await userEvent.click(field);
    await userEvent.tab();
    const message = await canvas.findByText('Enter an email address like name@example.com.');
    await expect(message.closest('[aria-live="polite"]')).not.toBeNull();
    await expect(field).toBeInvalid();
  },
};

export const Password: Story = {
  args: { label: 'Password', type: 'password', autoComplete: 'current-password', defaultValue: 'spike2026' },
  play: async ({ canvas, userEvent }) => {
    // Show password reveals the text, and its name says what it will do next.
    const field = canvas.getByLabelText('Password', { selector: 'input' });
    await expect(field).toHaveAttribute('type', 'password');
    await userEvent.click(canvas.getByRole('button', { name: 'Show password' }));
    await expect(field).toHaveAttribute('type', 'text');
    await userEvent.click(canvas.getByRole('button', { name: 'Hide password' }));
    await expect(field).toHaveAttribute('type', 'password');
  },
};

export const PrefixAndSuffix: Story = {
  args: { label: 'Entry fee', type: 'number', prefix: '$', suffix: 'per team' },
  play: async ({ canvas }) => {
    // The prefix and suffix are read with the field, and number brings a decimal keyboard.
    const field = canvas.getByRole('textbox', { name: 'Entry fee' });
    await expect(field).toHaveAccessibleDescription('$ per team');
    await expect(field).toHaveAttribute('inputmode', 'decimal');
  },
};

export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = useState('Lopez/Reyes');
    return (
      <Stack gap="sm">
        <TextField {...args} value={value} onValueChange={setValue} />
        <Button variant="secondary" onPress={() => setValue('')}>
          Clear
        </Button>
      </Stack>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Team name' });
    await expect(field).toHaveValue('Lopez/Reyes');
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await expect(field).toHaveValue('');
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Lopez/Reyes' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Team name' })).toBeDisabled();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="lg">
      {textFieldSizes.map((size) => (
        <TextField key={size} label={`Team name, ${size}`} size={size} placeholder="Lopez/Reyes" />
      ))}
      <TextField label="Search teams" iconStart="search" />
      <TextField label="Hidden label" hideLabel placeholder="Hidden label" />
      <TextField label="Phone" type="tel" description="We text you when your match is called." />
      <TextField label="Email" type="email" required defaultValue="lopez@" error="Enter an email address like name@example.com." />
      <TextField label="Password" type="password" defaultValue="spike2026" />
      <TextField label="Entry fee" type="number" prefix="$" suffix="per team" defaultValue="40" />
      <TextField label="Team name" disabled defaultValue="Lopez/Reyes" />
    </Stack>
  ),
};
