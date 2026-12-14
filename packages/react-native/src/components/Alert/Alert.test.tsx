import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { Alert } from './Alert.js';

describe('Alert', () => {
  test('shows its title and message, and says nothing unless announced', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
    await render(<Alert title="Match moved">Now on court 3.</Alert>);
    expect(screen.getByText('Match moved')).toBeTruthy();
    expect(screen.getByText('Now on court 3.')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(announce).not.toHaveBeenCalled();
    announce.mockRestore();
  });

  test('announced danger is an alert and says its title and message', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
    await render(
      <Alert tone="danger" title="Scores not sent" announce>
        Try again.
      </Alert>,
    );
    // The view keeps its children separate, so the role sits on its props.
    expect((screen.toJSON() as { props: { role?: string } }).props.role).toBe('alert');
    expect(announce).toHaveBeenCalledWith('Scores not sent. Try again.');
    announce.mockRestore();
  });

  test('the dismiss button calls onDismiss', async () => {
    const onDismiss = jest.fn();
    await render(<Alert onDismiss={onDismiss}>Saved.</Alert>);
    await fireEvent.press(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
