import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { Checkbox } from './Checkbox';

const meta = {
  title: 'Inputs/Checkbox',
  component: Checkbox,
  args: { label: 'Email me the schedule', onCheckedChange: fn() },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const box = canvas.getByRole('checkbox', { name: 'Email me the schedule' });
    await expect(box).not.toBeChecked();
    // The label checks it too.
    await userEvent.click(canvas.getByText('Email me the schedule'));
    await expect(box).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(true);
    // Space, from the keyboard.
    await userEvent.keyboard(' ');
    await expect(box).not.toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(false);
  },
};

export const WithDescription: Story = {
  args: { description: 'Sent the evening before each match day.', defaultChecked: true },
  play: async ({ canvas }) => {
    const box = canvas.getByRole('checkbox', { name: 'Email me the schedule' });
    await expect(box).toBeChecked();
    await expect(box).toHaveAccessibleDescription('Sent the evening before each match day.');
  },
};

export const Required: Story = {
  args: { label: 'I agree to the tournament rules', required: true, error: 'Agree to the rules to enter.' },
  play: async ({ canvas }) => {
    const box = canvas.getByRole('checkbox', { name: 'I agree to the tournament rules' });
    await expect(box).toBeRequired();
    await expect(box).toBeInvalid();
    await expect(box).toHaveAccessibleDescription('Agree to the rules to enter.');
  },
};

export const HiddenLabel: Story = {
  args: { label: 'Court 1 for Open', hideLabel: true },
  play: async ({ args, canvas, userEvent }) => {
    // Out of sight, the label still names the box, which has a full target to press.
    const box = canvas.getByRole('checkbox', { name: 'Court 1 for Open' });
    const { width, height } = box.getBoundingClientRect();
    await expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);
    await userEvent.click(box);
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(true);
  },
};

const days = ['Saturday', 'Sunday'];

export const Indeterminate: Story = {
  render: function Render() {
    const [chosen, setChosen] = useState(['Saturday']);
    const all = chosen.length === days.length;
    return (
      <Stack gap="xs">
        <Checkbox
          label="Both days"
          checked={all}
          indeterminate={chosen.length > 0 && !all}
          onCheckedChange={(checked) => setChosen(checked ? days : [])}
        />
        {days.map((day) => (
          <div key={day} style={{ paddingInlineStart: 'var(--squilp-space-inset-lg)' }}>
            <Checkbox
              label={day}
              checked={chosen.includes(day)}
              onCheckedChange={(checked) => setChosen(checked ? [...chosen, day] : chosen.filter((other) => other !== day))}
            />
          </div>
        ))}
      </Stack>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const parent = canvas.getByRole('checkbox', { name: 'Both days' });
    // Partly checked reads as mixed.
    await expect(parent).toBePartiallyChecked();
    await userEvent.click(parent);
    await expect(parent).toBeChecked();
    await expect(canvas.getByRole('checkbox', { name: 'Sunday' })).toBeChecked();
    await userEvent.click(parent);
    await expect(canvas.getByRole('checkbox', { name: 'Saturday' })).not.toBeChecked();
  },
};

export const InAForm: Story = {
  render: function Render(args) {
    const [sent, setSent] = useState('nothing');
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSent(String(new FormData(event.currentTarget).get('updates') ?? 'nothing'));
        }}
      >
        <Stack gap="sm">
          <Checkbox {...args} name="updates" value="yes" />
          <button type="submit">Send</button>
          <p>Sent: {sent}</p>
        </Stack>
      </form>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Email me the schedule' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
    await expect(canvas.getByText('Sent: yes')).toBeVisible();
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultChecked: true },
  play: async ({ args, canvas, userEvent }) => {
    const box = canvas.getByRole('checkbox', { name: 'Email me the schedule' });
    await expect(box).toBeDisabled();
    await userEvent.click(canvas.getByText('Email me the schedule'));
    await expect(args.onCheckedChange).not.toHaveBeenCalled();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="md">
      <Checkbox label="Not checked" />
      <Checkbox label="Checked" defaultChecked />
      <Checkbox label="Mixed" indeterminate />
      <Checkbox label="Hidden label" hideLabel />
      <Checkbox label="Hidden label, with an error" hideLabel error="Choose a court." />
      <Checkbox label="With a description" description="Sent the evening before each match day." />
      <Checkbox label="Required, with an error" required error="Agree to the rules to enter." />
      <Checkbox label="Disabled" disabled />
      <Checkbox label="Disabled and checked" disabled defaultChecked />
    </Stack>
  ),
};
