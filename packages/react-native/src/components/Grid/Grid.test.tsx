import { describe, expect, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { theme } from '../../internal/theme.js';
import { Grid } from './Grid.js';

// The grid is the root view, and each child sits in a cell view of its own.
const grid = () => screen.root;
const cell = (index: number) => screen.root.children[index] as typeof screen.root;

async function layOut(width: number) {
  await fireEvent(grid(), 'layout', { nativeEvent: { layout: { width, height: 100, x: 0, y: 0 } } });
}

describe('Grid', () => {
  test('follows the layout grid for its own width', async () => {
    await render(
      <Grid>
        <Text>A</Text>
      </Grid>,
    );
    await layOut(700);
    const gutter = theme.layout.grid.gutter.medium;
    expect(grid()).toHaveStyle({ columnGap: gutter, rowGap: gutter });
    expect(cell(0)).toHaveStyle({ width: Math.floor(((700 - gutter * 7) / 8) * 100) / 100 });
  });

  test('takes columns for each size class', async () => {
    await render(
      <Grid columns={{ compact: 1, medium: 2, expanded: 3 }} gap="sm">
        <Text>A</Text>
        <Text>B</Text>
      </Grid>,
    );
    await layOut(320);
    expect(cell(0)).toHaveStyle({ width: 320 });
    await layOut(1200);
    expect(cell(1)).toHaveStyle({ width: Math.floor(((1200 - theme.space.inline.sm * 2) / 3) * 100) / 100 });
    expect(grid()).toHaveStyle({ rowGap: theme.space.stack.sm });
  });
});
