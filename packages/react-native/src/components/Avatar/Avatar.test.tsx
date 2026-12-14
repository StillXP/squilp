import { describe, expect, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Avatar } from './Avatar.js';

describe('Avatar', () => {
  test('without an image, shows the initials and is an image named by name', async () => {
    await render(<Avatar name="Net Gains VC" />);
    expect(screen.getByRole('img', { name: 'Net Gains VC' })).toBeTruthy();
    expect(screen.getByText('NG')).toBeTruthy();
  });

  test('shows the initials when the image fails to load', async () => {
    await render(<Avatar name="Spikers" src="https://example.invalid/crest.png" />);
    await fireEvent(screen.getByTestId('avatar'), 'error');
    expect(screen.getByText('S')).toBeTruthy();
  });

  test('decorative, screen readers pass over it', async () => {
    await render(<Avatar name="Spikers" decorative />);
    expect(screen.queryByRole('img')).toBeNull();
  });
});
