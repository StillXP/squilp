import { selectSizes } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { Combobox } from './Combobox';

const teams = [
  'Beach Bums', 'Block Party', 'Dig Deep', 'Free Ballers', 'Kill Shots', 'Net Gains',
  'Pass Masters', 'Set Point', 'Side Out', 'Spike Lee', 'Sand Storm', 'Top Spin',
].map((label) => ({ value: label.toLowerCase().replace(/ /g, '-'), label }));
teams[4] = { ...teams[4], disabled: true };

const meta = {
  title: 'Inputs/Combobox',
  component: Combobox,
  args: { label: 'Team', options: teams, onValueChange: fn() },
  argTypes: { size: { control: 'inline-radio', options: selectSizes } },
  decorators: [(Story) => <div style={{ maxInlineSize: '24rem', minBlockSize: '22rem' }}>{Story()}</div>],
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Team' });
    await expect(field).toHaveAttribute('aria-expanded', 'false');
    // Typing opens the list, narrowed to the labels that contain the words.
    await userEvent.type(field, 'sp');
    await expect(field).toHaveAttribute('aria-expanded', 'true');
    const list = canvas.getByRole('listbox', { name: 'Team' });
    await waitFor(() => expect(list).toBeVisible());
    await expect(canvas.getAllByRole('option').map((option) => option.textContent)).toEqual(['Spike Lee', 'Top Spin']);
    await expect(canvas.getByText('2 matches')).toBeInTheDocument();
    // Arrow keys move the highlight; Enter chooses and closes.
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await expect(field).toHaveAttribute('aria-activedescendant', canvas.getByRole('option', { name: 'Top Spin' }).id);
    await userEvent.keyboard('{Enter}');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('top-spin');
    await expect(field).toHaveValue('Top Spin');
    await expect(field).toHaveAttribute('aria-expanded', 'false');
  },
};

export const ChoosingWithThePointer: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Team' });
    await userEvent.click(field);
    await expect(field).toHaveAttribute('aria-expanded', 'true');
    // A disabled option cannot be chosen.
    await userEvent.click(canvas.getByRole('option', { name: 'Kill Shots' }));
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole('option', { name: 'Dig Deep' }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith('dig-deep');
    await expect(field).toHaveFocus();
    await expect(canvas.getByRole('option', { name: 'Dig Deep', hidden: true })).toHaveAttribute('aria-selected', 'true');
  },
};

export const LeavingPutsBackTheChoice: Story = {
  args: { defaultValue: 'set-point' },
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Team' });
    await expect(field).toHaveValue('Set Point');
    await userEvent.clear(field);
    await userEvent.type(field, 'zz');
    await expect(canvas.getByText('No matches', { selector: 'p' })).toBeVisible();
    await userEvent.tab();
    await expect(field).toHaveValue('Set Point');
    await expect(args.onValueChange).not.toHaveBeenCalled();
    // Typing a label exactly chooses it; emptying the box clears the choice.
    await userEvent.clear(field);
    await userEvent.type(field, 'side out');
    await userEvent.tab();
    await expect(args.onValueChange).toHaveBeenLastCalledWith('side-out');
    await expect(field).toHaveValue('Side Out');
    await userEvent.clear(field);
    await userEvent.tab();
    await expect(args.onValueChange).toHaveBeenLastCalledWith('');
  },
};

export const Escape: Story = {
  args: { defaultValue: 'net-gains' },
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Team' });
    await userEvent.click(field);
    await expect(field).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await expect(field).toHaveAttribute('aria-expanded', 'false');
    await expect(field).toHaveValue('Net Gains');
    await userEvent.keyboard('{Escape}');
    await expect(field).toHaveValue('');
  },
};

export const WithError: Story = {
  args: { required: true, description: 'As on the entry form.', error: 'Choose your team.' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('combobox', { name: 'Team' });
    await expect(field).toBeRequired();
    await expect(field).toBeInvalid();
    await expect(field).toHaveAccessibleDescription('As on the entry form. Choose your team.');
  },
};

export const InAForm: Story = {
  render: function Render(args) {
    const [sent, setSent] = useState('');
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSent(String(new FormData(event.currentTarget).get('team')));
        }}
      >
        <Stack gap="sm">
          <Combobox {...args} name="team" defaultValue="block-party" />
          <button type="submit">Send</button>
          <p>Sent: {sent}</p>
        </Stack>
      </form>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
    await expect(canvas.getByText('Sent: block-party')).toBeVisible();
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'side-out' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Team' })).toBeDisabled();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="lg">
      {selectSizes.map((size) => (
        <Combobox key={size} label={`Team, ${size}`} size={size} options={teams} />
      ))}
      <Combobox label="Team" description="As on the entry form." options={teams} defaultValue="dig-deep" />
      <Combobox label="Team" required options={teams} error="Choose your team." />
      <Combobox label="Team" disabled options={teams} defaultValue="dig-deep" />
    </Stack>
  ),
};
