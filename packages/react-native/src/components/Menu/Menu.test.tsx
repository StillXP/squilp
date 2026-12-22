import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { IconButton } from '../IconButton/IconButton.js';
import { Menu } from './Menu.js';

// Opening a Modal can take longer than Jest's 5 seconds on CI, as in Popover's tests.
jest.setTimeout(20_000);

describe('Menu', () => {
  test('opens from its trigger, and closes when an item is chosen', async () => {
    const edit = jest.fn();
    const onOpenChange = jest.fn();
    await render(
      <Menu
        label="Match actions"
        trigger={<IconButton icon="more" label="Match actions" />}
        onOpenChange={onOpenChange}
        items={[
          { key: 'edit', label: 'Edit match', icon: 'edit', onPress: edit },
          { key: 'delete', label: 'Delete match', danger: true },
        ]}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Match actions' }));
    // The menu is a container, so it is found by its label, as Popover's dialog is.
    expect(screen.getAllByLabelText('Match actions').some((node) => node.props.role === 'menu')).toBe(true);
    await fireEvent.press(screen.getByRole('menuitem', { name: 'Edit match' }));
    expect(edit).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByText('Edit match')).toBeNull();
  });

  test('marks the current page as selected', async () => {
    await render(
      <Menu
        defaultOpen
        label="Stages"
        trigger={<IconButton icon="more" label="Stages" />}
        items={[
          { key: 'pools', label: 'Pools', current: true },
          { key: 'playoffs', label: 'Playoffs' },
        ]}
      />,
    );
    expect(screen.getByRole('menuitem', { name: 'Pools', selected: true })).toBeTruthy();
    expect(screen.queryByRole('menuitem', { name: 'Playoffs', selected: true })).toBeNull();
  });

  test('keeps a disabled item from being chosen', async () => {
    const score = jest.fn();
    await render(<Menu defaultOpen label="Match actions" trigger={<IconButton icon="more" label="Match actions" />} items={[{ key: 'score', label: 'Enter score', onPress: score, disabled: true }]} />);
    await fireEvent.press(screen.getByRole('menuitem', { name: 'Enter score' }));
    expect(score).not.toHaveBeenCalled();
  });
});
