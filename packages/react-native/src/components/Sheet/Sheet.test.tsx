import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from '../Text/Text.js';
import { Sheet } from './Sheet.js';

describe('Sheet', () => {
  test('is a named dialog whose Close and scrim close it', async () => {
    const onOpenChange = jest.fn();
    await render(
      <Sheet title="Match details" description="Court 2." open onOpenChange={onOpenChange}>
        <Text>Winner advances.</Text>
      </Sheet>,
    );
    // The panel stays a container, so screen readers reach what is inside it.
    expect(screen.getByLabelText('Match details').props.role).toBe('dialog');
    expect(screen.getByRole('heading', { name: 'Match details' })).toBeTruthy();
    expect(screen.getByText('Winner advances.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Close' }));
    await fireEvent.press(screen.getByTestId('sheet-scrim', { includeHiddenElements: true }));
    expect(onOpenChange).toHaveBeenCalledTimes(2);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });
});
