import { describe, expect, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { ProgressBar } from './ProgressBar.js';

describe('ProgressBar', () => {
  test('is a progress bar named by its label, with its value as a percentage', async () => {
    await render(<ProgressBar label="Uploading roster" value={40} />);
    expect(screen.getByRole('progressbar', { name: 'Uploading roster' })).toHaveProp('accessibilityValue', { min: 0, max: 100, now: 40, text: '40%' });
  });

  test("says formatValue's words, is hinted by its description, and stops at the ends", async () => {
    await render(
      <ProgressBar label="Matches played" value={9} max={8} formatValue={(value, max) => `${value} of ${max} matches`} description="Pool play, Saturday." />,
    );
    const bar = screen.getByRole('progressbar', { name: 'Matches played' });
    expect(bar).toHaveProp('accessibilityValue', { min: 0, max: 8, now: 8, text: '8 of 8 matches' });
    expect(bar).toHaveProp('accessibilityHint', 'Pool play, Saturday.');
  });
});
