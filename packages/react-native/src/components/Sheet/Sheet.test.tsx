import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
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

  test('docks to the bottom, or to the start side at full height', async () => {
    const styleOf = () => StyleSheet.flatten(screen.getByLabelText('Places').props.style);
    const { rerender } = await render(<Sheet title="Places" open onOpenChange={() => {}} />);
    expect(styleOf()).toMatchObject({ bottom: 0, alignSelf: 'center' });
    expect(styleOf().top).toBeUndefined();
    await rerender(<Sheet title="Places" side="start" open onOpenChange={() => {}} />);
    expect(styleOf()).toMatchObject({ top: 0, bottom: 0, start: 0 });
    expect(styleOf().maxHeight).toBeUndefined();
  });
});
