import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { theme } from '../../internal/theme.js';
import { Tag } from './Tag.js';

describe('Tag', () => {
  test('shows its words, with no button unless removable', async () => {
    await render(<Tag>Division 1</Tag>);
    expect(screen.getByText('Division 1')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  test('has a remove button named for its words, reaching size.target.min', async () => {
    const onRemove = jest.fn();
    await render(<Tag onRemove={onRemove}>Division 1</Tag>);
    const remove = screen.getByRole('button', { name: 'Remove Division 1' });
    expect(theme.size.icon.sm + 2 * remove.props.hitSlop).toBeGreaterThanOrEqual(theme.size.target.min);
    await fireEvent.press(remove);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
