import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { SearchField } from './SearchField';

const meta = {
  title: 'Inputs/SearchField',
  component: SearchField,
  args: { label: 'Search teams', placeholder: 'Team or club', onValueChange: fn(), onSearch: fn() },
  decorators: [(Story) => <div style={{ maxInlineSize: 'var(--squilp-size-overlay-sm)' }}>{Story()}</div>],
} satisfies Meta<typeof SearchField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('searchbox', { name: 'Search teams' });
    await expect(canvas.queryByRole('button', { name: 'Clear search' })).toBeNull();
    await userEvent.type(field, 'Spikers');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('Spikers');
    // Enter searches.
    await userEvent.keyboard('{Enter}');
    await expect(args.onSearch).toHaveBeenLastCalledWith('Spikers');
    // The clear button empties the field and puts focus back in it.
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }));
    await expect(field).toHaveValue('');
    await expect(field).toHaveFocus();
    await expect(args.onValueChange).toHaveBeenLastCalledWith('');
    // Escape clears too.
    await userEvent.type(field, 'Blockers');
    await userEvent.keyboard('{Escape}');
    await expect(field).toHaveValue('');
  },
};

export const HiddenLabel: Story = {
  args: { hideLabel: true },
  play: async ({ canvas }) => {
    // Out of sight, still the field's name.
    await expect(canvas.getByRole('searchbox', { name: 'Search teams' })).toBeVisible();
    await expect(canvas.getByText('Search teams')).toHaveAttribute('for');
  },
};

export const WithDescription: Story = {
  args: { description: 'Searches every division.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('searchbox', { name: 'Search teams' })).toHaveAccessibleDescription('Searches every division.');
  },
};

const teams = ['Blockers', 'Net Ninjas', 'Spikers', 'Sand Storm'];

export const Filtering: Story = {
  render: function Render(args) {
    const [query, setQuery] = useState('');
    const found = teams.filter((team) => team.toLowerCase().includes(query.toLowerCase()));
    return (
      <Stack gap="sm">
        <SearchField {...args} value={query} onValueChange={setQuery} />
        <ul>
          {found.map((team) => (
            <li key={team}>{team}</li>
          ))}
        </ul>
      </Stack>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search teams' }), 'ni');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(1);
    await expect(canvas.getByText('Net Ninjas')).toBeVisible();
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Spikers' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('searchbox', { name: 'Search teams' })).toBeDisabled();
    await expect(canvas.queryByRole('button', { name: 'Clear search' })).toBeNull();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="md">
      <SearchField label="Small" size="sm" placeholder="Team or club" />
      <SearchField label="Medium, with text" defaultValue="Spikers" />
      <SearchField label="Large" size="lg" placeholder="Team or club" />
      <SearchField label="Hidden label" hideLabel placeholder="Search teams" />
      <SearchField label="With a description" description="Searches every division." />
      <SearchField label="Disabled" disabled defaultValue="Spikers" />
    </Stack>
  ),
};
