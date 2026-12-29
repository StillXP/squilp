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
    const name = canvas.getByRole('rowheader', { name: 'Dig Deep' });
    await expect(name).toBeVisible();
    // The checkbox sits at the card's end, clear of the name at its start.
    const words = document.createRange();
    words.selectNodeContents(name);
    const box = canvas.getByRole('checkbox', { name: 'Select Dig Deep' });
    await expect(box.getBoundingClientRect().left).toBeGreaterThanOrEqual(words.getBoundingClientRect().right);
  },
};

const headerSitsAtTheTop: Story['play'] = async ({ canvas, canvasElement }) => {
  await expect(canvas.getByRole('table', { name: 'Pool A standings' })).toBeInTheDocument();
  const region = canvasElement.querySelector('[role="region"]')!;
  const head = canvasElement.querySelector('thead')!;
  await expect(head.getBoundingClientRect().top - region.getBoundingClientRect().top).toBeLessThanOrEqual(1);
};

// Out of sight, the caption still names the table and takes no room above it.
export const HiddenCaption: Story = {
  args: { hideCaption: true },
  play: headerSitsAtTheTop,
};

export const PhoneWithHiddenCaption: Story = {
  args: { hideCaption: true, selectable: true },
  decorators: [(Story) => <div style={{ inlineSize: '22rem' }}>{Story()}</div>],
  play: headerSitsAtTheTop,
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

const wide = [
  ...columns,
  { key: 'lost', header: 'Lost', align: 'end' as const, value: (row: Standing) => row.played - row.won },
  { key: 'points', header: 'Points for', align: 'end' as const, value: (row: Standing) => row.won * 21 + 40 },
  { key: 'against', header: 'Points against', align: 'end' as const, value: (row: Standing) => (row.played - row.won) * 21 + 55 },
];

// A table too wide for its space scrolls sideways; the team names and their
// checkboxes stay in place (0154).
export const ScrollsSideways: Story = {
  args: { columns: wide, selectable: true, compactLayout: 'scroll' },
  decorators: [(Story) => <div style={{ inlineSize: '22rem' }}>{Story()}</div>],
  play: async ({ canvas, canvasElement }) => {
    const region = canvasElement.querySelector<HTMLElement>('[role="region"]')!;
    const name = canvas.getByRole('rowheader', { name: 'Sandstorm' });
    const box = canvas.getByRole('checkbox', { name: 'Select Sandstorm' }).closest('td')!;
    const played = canvas.getAllByRole('cell').find((cell) => cell.textContent === '4')!;
    const before = { name: name.getBoundingClientRect().left, played: played.getBoundingClientRect().left };
    region.scrollLeft = region.scrollWidth;
    await new Promise((resolve) => requestAnimationFrame(resolve));
    await expect(region.scrollLeft).toBeGreaterThan(0);
    await expect(name.getBoundingClientRect().left).toBeCloseTo(before.name, 0);
    await expect(box.getBoundingClientRect().right).toBeCloseTo(name.getBoundingClientRect().left, 0);
    await expect(played.getBoundingClientRect().left).toBeLessThan(before.played);
    await expect(canvasElement.querySelector('caption')!.getBoundingClientRect().left).toBeGreaterThanOrEqual(region.getBoundingClientRect().left);
  },
};

// A cell that gives null is left out of its card: Dig Deep has no note.
export const PhoneWithEmptyCells: Story = {
  args: {
    columns: [...columns, { key: 'note', header: 'Note', cell: (row: Standing) => (row.won === 4 ? null : row.won >= 3 ? 'Playoffs' : 'Out') }],
  },
  decorators: [(Story) => <div style={{ inlineSize: '22rem' }}>{Story()}</div>],
  play: async ({ canvas }) => {
    const row = (team: string) => canvas.getByRole('rowheader', { name: team }).closest('tr')!;
    await expect(within(row('Sandstorm')).getByText('Playoffs')).toBeVisible();
    const empty = row('Dig Deep').querySelector('[data-empty]')!;
    await expect(empty).toHaveAttribute('data-label', 'Note');
    await expect(empty).not.toBeVisible();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  args: { selectable: true, defaultSelected: ['sandstorm'], defaultSort: { key: 'won', direction: 'descending' } },
};
