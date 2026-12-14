import { describe, expect, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { theme } from '../../internal/theme.js';
import { Divider } from './Divider.js';

describe('Divider', () => {
  test('is a thin horizontal line that screen readers pass over', async () => {
    await render(<Divider />);
    const line = screen.getByTestId('divider', { includeHiddenElements: true });
    expect(line.props.importantForAccessibility).toBe('no-hide-descendants');
    expect(StyleSheet.flatten(line.props.style).height).toBe(theme.border.width.thin);
  });

  test('vertical, it is thin across and stretches down', async () => {
    await render(<Divider orientation="vertical" />);
    const style = StyleSheet.flatten(screen.getByTestId('divider', { includeHiddenElements: true }).props.style);
    expect(style.width).toBe(theme.border.width.thin);
    expect(style.alignSelf).toBe('stretch');
  });
});
