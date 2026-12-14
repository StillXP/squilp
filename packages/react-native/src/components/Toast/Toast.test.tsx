import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { Button } from '../Button/Button.js';
import { ToastProvider, useToast } from './Toast.js';

function Demo({ onUndo }: { onUndo?: () => void }) {
  const toast = useToast();
  return (
    <>
      <Button onPress={() => toast.show({ message: 'Scores sent', tone: 'success' })}>Send</Button>
      <Button onPress={() => toast.show({ message: 'Match removed', action: { label: 'Undo', onPress: onUndo ?? (() => {}) } })}>Remove</Button>
    </>
  );
}

describe('Toast', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
  });
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test('announces a toast and hides it after the timeout', async () => {
    await render(
      <ToastProvider>
        <Demo />
      </ToastProvider>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByText('Scores sent')).toBeTruthy();
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith('Scores sent');
    await act(async () => {
      jest.advanceTimersByTime(6000);
    });
    expect(screen.queryByText('Scores sent')).toBeNull();
  });

  test('a toast with an action stays, and the action dismisses it', async () => {
    const onUndo = jest.fn();
    await render(
      <ToastProvider>
        <Demo onUndo={onUndo} />
      </ToastProvider>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Remove' }));
    await act(async () => {
      jest.advanceTimersByTime(60000);
    });
    expect(screen.getByText('Match removed')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Match removed')).toBeNull();
  });
});
