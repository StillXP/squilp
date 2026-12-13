import { describe, expect, jest, test } from '@jest/globals';
import { act, render, screen, userEvent } from '@testing-library/react-native';
import { theme } from '../../internal/theme.js';
import { Button } from '../Button/Button.js';
import { IconButton } from '../IconButton/IconButton.js';
import { Text } from '../Text/Text.js';
import { Popover } from './Popover.js';

// The first test opens a Modal, which takes longer than Jest's 5 seconds on
// CI's runners, though not locally.
jest.setTimeout(20_000);

describe('Popover', () => {
  // The dialog is a container, not one accessibility element, so it is found by its label.
  test('opens from its trigger as a named dialog, and the trigger says so', async () => {
    const onOpenChange = jest.fn();
    await render(
      <Popover label="Match details" trigger={<Button>Details</Button>} onOpenChange={onOpenChange}>
        <Text>Pool A, court 2</Text>
      </Popover>,
    );
    const trigger = screen.getByRole('button', { name: 'Details' });
    expect(trigger).toBeCollapsed();
    expect(screen.queryByText('Pool A, court 2')).toBeNull();
    await userEvent.setup().press(trigger);
    expect(screen.getByLabelText('Match details')).toHaveStyle({ backgroundColor: theme.color.light.backgroundOverlay, boxShadow: theme.elevation.overlay });
    expect(screen.getByText('Pool A, court 2')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Details' })).toBeExpanded();
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
  });

  test('closes on the escape gesture', async () => {
    await render(
      <Popover label="Match details" defaultOpen trigger={<IconButton icon="info" label="About this match" />}>
        <Text>Pool A, court 2</Text>
      </Popover>,
    );
    expect(screen.getByLabelText('Match details')).toHaveProp('role', 'dialog');
    await act(() => screen.getByLabelText('Match details').props.onAccessibilityEscape());
    expect(screen.queryByText('Pool A, court 2')).toBeNull();
  });

  test('follows open when controlled', async () => {
    const onOpenChange = jest.fn();
    const view = await render(
      <Popover label="Match details" open={false} onOpenChange={onOpenChange} trigger={<Button>Details</Button>}>
        <Text>Pool A, court 2</Text>
      </Popover>,
    );
    await userEvent.setup().press(screen.getByRole('button', { name: 'Details' }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByText('Pool A, court 2')).toBeNull();
    await view.rerender(
      <Popover label="Match details" open onOpenChange={onOpenChange} trigger={<Button>Details</Button>}>
        <Text>Pool A, court 2</Text>
      </Popover>,
    );
    expect(screen.getByText('Pool A, court 2')).toBeTruthy();
  });

  test('a Button outside a Popover has no expanded state', async () => {
    await render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).not.toBeExpanded();
    expect(button).not.toBeCollapsed();
  });
});
