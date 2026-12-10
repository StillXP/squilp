import { describe, expect, test } from '@jest/globals';
import { isHiddenFromAccessibility, render, screen } from '@testing-library/react-native';
import { theme } from '../../internal/theme.js';
import { Text } from '../Text/Text.js';
import { Icon } from './Icon.js';

type Host = { type: string; props: Record<string, unknown>; children: (Host | string)[] };

// The fill on the drawn SVG, found by its host type.
function svgFill(node: Host): unknown {
  if (node.type === 'RNSVGSvgView') return node.props.fill;
  for (const child of node.children) {
    if (typeof child === 'object') {
      const fill = svgFill(child);
      if (fill !== undefined) return fill;
    }
  }
  return undefined;
}

const root = () => screen.root as unknown as Host;

describe('Icon', () => {
  test('is hidden from assistive tech without a label', async () => {
    await render(<Icon name="favorite" />);
    expect(screen.queryByRole('img')).toBeNull();
    expect(isHiddenFromAccessibility(screen.root)).toBe(true);
  });

  test('is a named image with a label', async () => {
    await render(<Icon name="error" label="Error" />);
    expect(screen.getByRole('img', { name: 'Error' })).toBeOnTheScreen();
  });

  test('is drawn at its size token', async () => {
    await render(<Icon name="error" label="Error" size="xl" />);
    expect(screen.getByRole('img')).toHaveStyle({ width: theme.size.icon.xl, height: theme.size.icon.xl });
  });

  test('takes the color of the text around it', async () => {
    await render(
      <Text color="success">
        <Icon name="success" label="Saved" /> Saved
      </Text>,
    );
    expect(svgFill(root())).toBe(theme.color.light.textSuccess);
  });

  test('takes a color role of its own', async () => {
    await render(<Icon name="warning" color="warning" />);
    expect(svgFill(root())).toBe(theme.color.light.textWarning);
  });
});
