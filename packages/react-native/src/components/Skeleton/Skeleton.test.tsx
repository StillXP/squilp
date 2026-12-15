import { describe, expect, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { Skeleton } from './Skeleton.js';

describe('Skeleton', () => {
  test('is hidden from screen readers, with a bar per line', async () => {
    await render(<Skeleton lines={3} />);
    const skeleton = screen.getByTestId('skeleton', { includeHiddenElements: true });
    expect(skeleton).toHaveProp('importantForAccessibility', 'no-hide-descendants');
    expect(skeleton).toHaveProp('accessibilityElementsHidden', true);
    expect(skeleton.children).toHaveLength(3);
  });

  test('draws a circle of the size.icon size', async () => {
    await render(<Skeleton shape="circle" size="lg" />);
    expect(JSON.stringify(screen.toJSON())).toContain('"borderRadius":9999');
  });
});
