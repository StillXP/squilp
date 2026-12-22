import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Badge } from '../Badge/Badge';
import { SearchField } from '../SearchField/SearchField';
import { variantsSnapshot } from '../snapshot';
import { DataTable } from './DataTable';

interface Standing {
  id: string;
  team: string;
  played: number;
  won: number;
  ratio: number;
}

const standings: Standing[] = [
  { id: 'sandstorm', team: 'Sandstorm', played: 4, won: 3, ratio: 2.5 },
  { id: 'dig-deep', team: 'Dig Deep', played: 4, won: 4, ratio: 4 },
  { id: 'block-party', team: 'Block Party', played: 4, won: 1, ratio: 0.6 },
  { id: 'net-gains', team: 'Net Gains', played: 4, won: 0, ratio: 0.2 },
];

const columns = [
  { key: 'team', header: 'Team', rowHeader: true, sortable: true },
  { key: 'played', header: 'Played', align: 'end' as const },
  { key: 'won', header: 'Won', align: 'end' as const, sortable: true },
  { key: 'ratio', header: 'Set ratio', align: 'end' as const, sortable: true, cell: (row: Standing) => row.ratio.toFixed(2) },
];

const meta = {
  title: 'Data display/Data table',
  component: DataTable<Standing>,
  args: { caption: 'Pool A standings', columns, rows: standings, rowKey: (row: Standing) => row.id },
} satisfies Meta<typeof DataTable<Standing>>;

export default meta;
type Story = StoryObj<typeof meta>;

const names = (canvasElement: HTMLElement) => [...canvasElement.querySelectorAll('tbody th')].map((cell) => cell.textContent);

export const Default: Story = {
  args: { onSortChange: fn() },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(canvas.getByRole('table', { name: 'Pool A standings' })).toBeVisible();
    await expect(canvas.getByRole('rowheader', { name: 'Sandstorm' })).toBeVisible();
    await expect(canvas.getByRole('columnheader', { name: /Won/ })).toHaveAttribute('aria-sort', 'none');
    await expect(canvas.getByRole('columnheader', { name: 'Played' })).not.toHaveAttribute('aria-sort');
    await userEvent.click(canvas.getByRole('button', { name: 'Won' }));
    await expect(args.onSortChange).toHaveBeenLastCalledWith({ key: 'won', direction: 'ascending' });
    await expect(canvas.getByRole('columnheader', { name: /Won/ })).toHaveAttribute('aria-sort', 'ascending');
    await expect(names(canvasElement)).toEqual(['Net Gains', 'Block Party', 'Sandstorm', 'Dig Deep']);
    await userEvent.click(canvas.getByRole('button', { name: 'Won' }));
    await expect(canvas.getByRole('columnheader', { name: /Won/ })).toHaveAttribute('aria-sort', 'descending');
    await expect(names(canvasElement)).toEqual(['Dig Deep', 'Sandstorm', 'Block Party', 'Net Gains']);
    await expect(canvas.getByText('Sorted by Won, descending')).toBeInTheDocument();
  },
};

export const Selectable: Story = {
  args: { selectable: true, onSelectedChange: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select Dig Deep' }));
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(['dig-deep']);
    await expect(canvas.getByRole('row', { name: /Dig Deep/ })).toHaveAttribute('aria-selected', 'true');
    const all = canvas.getByRole('checkbox', { name: 'Select all rows' });
    await expect(all).toHaveProperty('indeterminate', true);
    await userEvent.click(all);
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(['dig-deep', 'sandstorm', 'block-party', 'net-gains']);
    await userEvent.click(all);
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith([]);
  },
};

export const Filtered: Story = {
  render: (args) => {
    const [query, setQuery] = useState('');
    return (
      <div style={{ display: 'grid', gap: '1rem' }}>
        <SearchField label="Find a team" value={query} onValueChange={setQuery} />
        <DataTable {...args} query={query} />
      </div>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Find a team' }), 'dig');
    await expect(names(canvasElement)).toEqual(['Dig Deep']);
    await userEvent.clear(canvas.getByRole('searchbox', { name: 'Find a team' }));
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Find a team' }), 'zzz');
    await expect(canvas.getByText('No rows match')).toBeVisible();
  },
};

export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <DataTable {...args} caption="Loading standings" loading />
      <DataTable {...args} caption="Pool B standings" rows={[]} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('progressbar', { name: 'Loading' })).toBeVisible();
    await expect(within(canvas.getByRole('table', { name: 'Pool B standings' })).getByText('No rows')).toBeVisible();
  },
};

export const CustomCells: Story = {
  args: {
    columns: [
      ...columns,
      { key: 'status', header: 'Status', value: (row: Standing) => (row.won >= 3 ? 'Playoffs' : 'Out'), cell: (row: Standing) => <Badge tone={row.won >= 3 ? 'success' : 'neutral'}>{row.won >= 3 ? 'Playoffs' : 'Out'}</Badge> },
    ],
  },
};

export const Phone: Story = {
  args: { selectable: true, defaultSort: { key: 'won', direction: 'descending' } },
  decorators: [(Story) => <div style={{ inlineSize: '22rem' }}>{Story()}</div>],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Won' })).toBeVisible();
    await expect(canvas.getByRole('rowheader', { name: 'Dig Deep' })).toBeVisible();
  },
};

export const PhoneWithoutSorting: Story = {
  args: { columns: columns.map((column) => ({ ...column, sortable: false })) },
  decorators: [(Story) => <div style={{ inlineSize: '22rem' }}>{Story()}</div>],
  play: async ({ canvasElement }) => {
    // With no sort buttons beside it, the caption still spans the cards, not its longest word.
    const caption = canvasElement.querySelector('caption')!;
    const region = canvasElement.querySelector('[role="region"]')!;
    await expect(caption.getBoundingClientRect().width).toBe(region.getBoundingClientRect().width);
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  args: { selectable: true, defaultSelected: ['sandstorm'], defaultSort: { key: 'won', direction: 'descending' } },
};
