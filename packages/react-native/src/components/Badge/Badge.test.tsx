import { describe, expect, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { Badge } from './Badge.js';

describe('Badge', () => {
  test('reads as its words', async () => {
    await render(<Badge tone="live" variant="solid">Live</Badge>);
    expect(screen.getByText('Live')).toBeTruthy();
  });

  test('status tones show their icon unless showIcon is off', async () => {
    const tree = async (showIcon?: boolean) => JSON.stringify((await render(<Badge tone="success" showIcon={showIcon}>Clinched</Badge>), screen.toJSON()));
    expect(await tree()).toContain('RNSVGPath');
    expect(await tree(false)).not.toContain('RNSVGPath');
  });
});
