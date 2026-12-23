import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, useWindowDimensions } from 'react-native';
import { DataTable } from './DataTable.js';

jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: jest.fn() }));
const dimensions = useWindowDimensions as jest.MockedFunction<typeof useWindowDimensions>;
const wide = { width: 1180, height: 800, scale: 2, fontScale: 1 };
const phone = { width: 375, height: 800, scale: 2, fontScale: 1 };

interface Standing {
  id: string;
  team: string;
  won: number;
}
const rows: Standing[] = [
  { id: 'sandstorm', team: 'Sandstorm', won: 3 },
  { id: 'dig-deep', team: 'Dig Deep', won: 4 },
  { id: 'net-gains', team: 'Net Gains', won: 0 },
];
const columns = [
  { key: 'team', header: 'Team', rowHeader: true },
  { key: 'won', header: 'Won', align: 'end' as const, sortable: true },
];
const order = () => screen.getAllByText(/^(Sandstorm|Dig Deep|Net Gains)$/).map((node) => node.props.children);

describe('DataTable', () => {
  beforeEach(() => dimensions.mockReturnValue(wide));

  test('sorts by a header, and announces it', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    const onSortChange = jest.fn();
    await render(<DataTable caption="Pool A standings" columns={columns} rows={rows} rowKey={(row) => row.id} onSortChange={onSortChange} />);
    expect(screen.getByText('Pool A standings')).toBeTruthy();
    expect(order()).toEqual(['Sandstorm', 'Dig Deep', 'Net Gains']);
    await fireEvent.press(screen.getByRole('button', { name: 'Won' }));
    expect(onSortChange).toHaveBeenLastCalledWith({ key: 'won', direction: 'ascending' });
    expect(order()).toEqual(['Net Gains', 'Sandstorm', 'Dig Deep']);
    expect(announce).toHaveBeenLastCalledWith('Sorted by Won, ascending');
  });

  test('selects rows, one or all', async () => {
    const onSelectedChange = jest.fn();
    await render(<DataTable caption="Pool A standings" columns={columns} rows={rows} rowKey={(row) => row.id} selectable onSelectedChange={onSelectedChange} />);
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Select Dig Deep' }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(['dig-deep']);
    expect(screen.getByRole('checkbox', { name: 'Select all rows', checked: 'mixed' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Select all rows' }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(['dig-deep', 'sandstorm', 'net-gains']);
  });

  test('shows each row as a card of labeled values on a phone', async () => {
    dimensions.mockReturnValue(phone);
    await render(<DataTable caption="Pool A standings" columns={columns} rows={rows} rowKey={(row) => row.id} query="dig" />);
    expect(order()).toEqual(['Dig Deep']);
    expect(screen.getByRole('button', { name: 'Won' })).toBeTruthy();
    expect(screen.getAllByText('Won')).toHaveLength(2);
  });

  test('leaves a line out of a card when its cell gives null', async () => {
    dimensions.mockReturnValue(phone);
    const noted = [...columns, { key: 'note', header: 'Note', cell: (row: Standing) => (row.won === 4 ? null : row.won >= 3 ? 'Playoffs' : 'Out') }];
    await render(<DataTable caption="Pool A standings" columns={noted} rows={rows} rowKey={(row) => row.id} />);
    expect(screen.getAllByText('Note')).toHaveLength(2);
    expect(screen.getByText('Playoffs')).toBeTruthy();
    expect(screen.getByText('Out')).toBeTruthy();
  });

  test('says when nothing matches', async () => {
    await render(<DataTable caption="Pool A standings" columns={columns} rows={rows} rowKey={(row) => row.id} query="zzz" />);
    expect(screen.getByText('No rows match')).toBeTruthy();
  });
});
