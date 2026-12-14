import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Button } from '../Button/Button.js';
import { Dialog } from './Dialog.js';

describe('Dialog', () => {
  test('is a named dialog whose Close and scrim close it', async () => {
    const onOpenChange = jest.fn();
    await render(
      <Dialog title="Edit match" description="Change the court." open onOpenChange={onOpenChange} actions={<Button onPress={() => {}}>Save</Button>}>
        {null}
      </Dialog>,
    );
    // The panel stays a container, so screen readers reach what is inside it.
    expect(screen.getByLabelText('Edit match').props.role).toBe('dialog');
    expect(screen.getByRole('heading', { name: 'Edit match' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Close' }));
    await fireEvent.press(screen.getByTestId('dialog-scrim', { includeHiddenElements: true }));
    expect(onOpenChange).toHaveBeenCalledTimes(2);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  test('an alertdialog ignores the scrim', async () => {
    const onOpenChange = jest.fn();
    await render(<Dialog title="Remove this match?" role="alertdialog" open onOpenChange={onOpenChange} />);
    expect(screen.getByLabelText('Remove this match?').props.role).toBe('alertdialog');
    await fireEvent.press(screen.getByTestId('dialog-scrim', { includeHiddenElements: true }));
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
