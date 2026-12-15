import { describe, expect, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { Spinner } from './Spinner.js';

// The platform indicator's size, from the rendered tree.
const indicatorSize = (node: unknown): unknown => {
  if (!node || typeof node !== 'object') return undefined;
  const { type, props, children } = node as { type?: string; props?: { size?: unknown }; children?: unknown[] };
  if (type === 'ActivityIndicator') return props?.size;
  return (children ?? []).map(indicatorSize).find((size) => size !== undefined);
};

describe('Spinner', () => {
  test('is a progress bar named Loading by default', async () => {
    await render(<Spinner />);
    expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeTruthy();
    expect(indicatorSize(screen.toJSON())).toBe('small');
  });

  test('takes a label, and the large indicator at lg and xl', async () => {
    await render(<Spinner label="Loading standings" size="xl" />);
    expect(screen.getByRole('progressbar', { name: 'Loading standings' })).toBeTruthy();
    expect(indicatorSize(screen.toJSON())).toBe('large');
  });
});
