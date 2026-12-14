import { describe, expect, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Button } from '../Button/Button.js';
import { IconButton } from '../IconButton/IconButton.js';
import { Tooltip } from './Tooltip.js';

describe('Tooltip', () => {
  test('gives the button its words as a hint, and shows them on a long press', async () => {
    await render(
      <Tooltip content="Edit match">
        <IconButton icon="edit" label="Edit" />
      </Tooltip>,
    );
    const button = screen.getByRole('button', { name: 'Edit' });
    expect(button).toHaveProp('accessibilityHint', 'Edit match');
    expect(screen.queryByText('Edit match')).toBeNull();
    await fireEvent(button, 'longPress');
    expect(screen.getByText('Edit match')).toBeTruthy();
  });

  test('adds no hint when the words are the name', async () => {
    await render(
      <Tooltip content="Send scores">
        <Button>Send scores</Button>
      </Tooltip>,
    );
    expect(screen.getByRole('button', { name: 'Send scores' })).not.toHaveProp('accessibilityHint', 'Send scores');
  });
});
