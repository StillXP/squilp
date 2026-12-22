import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Linking } from 'react-native';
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

  test('with href is one link, named by label, that opens href', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    await render(
      <Tag tone="success" size="sm" href="/brackets/gold" label="Net Gains advances to Gold bracket">
        Gold bracket
      </Tag>,
    );
    const link = screen.getByRole('link', { name: 'Net Gains advances to Gold bracket' });
    expect(link.props.hitSlop.top).toBeGreaterThan(0);
    await fireEvent.press(link);
    expect(open).toHaveBeenCalledWith('/brackets/gold');
    open.mockRestore();
  });

  test('with onPress routes on its own, and alone is a button', async () => {
    const onPress = jest.fn();
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    await render(
      <>
        <Tag href="/brackets/gold" onPress={onPress}>
          Gold bracket
        </Tag>
        <Tag onPress={onPress}>Silver bracket</Tag>
      </>,
    );
    await fireEvent.press(screen.getByRole('link', { name: 'Gold bracket' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Silver bracket' }));
    expect(onPress).toHaveBeenCalledTimes(2);
    expect(open).not.toHaveBeenCalled();
    open.mockRestore();
  });

  test('a link tag has no remove button', async () => {
    await render(
      <Tag href="/brackets/gold" onRemove={() => {}}>
        Gold bracket
      </Tag>,
    );
    expect(screen.queryByRole('button')).toBeNull();
  });
});
