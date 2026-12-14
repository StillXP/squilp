import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';
import { SearchField } from './SearchField.js';

describe('SearchField', () => {
  test('is a searchbox named by its label, that searches and clears', async () => {
    const onValueChange = jest.fn();
    const onSearch = jest.fn();
    await render(<SearchField label="Search teams" description="Searches every division." onValueChange={onValueChange} onSearch={onSearch} />);
    const field = screen.getByRole('searchbox', { name: 'Search teams' });
    expect(field).toHaveProp('accessibilityHint', 'Searches every division.');
    expect(field).toHaveProp('returnKeyType', 'search');
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
    const user = userEvent.setup();
    await user.type(field, 'Spikers');
    expect(onValueChange).toHaveBeenLastCalledWith('Spikers');
    await fireEvent(field, 'submitEditing');
    expect(onSearch).toHaveBeenLastCalledWith('Spikers');
    await user.press(screen.getByRole('button', { name: 'Clear search' }));
    expect(onValueChange).toHaveBeenLastCalledWith('');
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });

  test('hides its label from sight, still named by it', async () => {
    await render(<SearchField label="Search teams" hideLabel />);
    expect(screen.getByRole('searchbox', { name: 'Search teams' })).toBeTruthy();
    expect(screen.queryByText('Search teams', { includeHiddenElements: true })).toBeNull();
  });

  test('cannot be changed or cleared when disabled', async () => {
    await render(<SearchField label="Search teams" defaultValue="Spikers" disabled />);
    expect(screen.getByRole('searchbox', { name: 'Search teams' })).toHaveProp('editable', false);
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });
});
