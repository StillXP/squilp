import { describe, expect, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { theme } from '../../internal/theme.js';
import { Stack } from './Stack.js';

describe('Stack', () => {
  test('stacks children vertically with no gap by default', async () => {
    await render(
      <Stack>
        <Text>A</Text>
      </Stack>,
    );
    expect(screen.root).toHaveStyle({ flexDirection: 'column', alignItems: 'stretch' });
  });

  test('takes vertical gaps from space.stack', async () => {
    await render(
      <Stack gap="xl">
        <Text>A</Text>
      </Stack>,
    );
    expect(screen.root).toHaveStyle({ gap: theme.space.stack.xl });
  });

  test('takes horizontal gaps from space.inline', async () => {
    await render(
      <Stack direction="horizontal" gap="md" justify="between" wrap>
        <Text>A</Text>
      </Stack>,
    );
    expect(screen.root).toHaveStyle({
      flexDirection: 'row',
      gap: theme.space.inline.md,
      justifyContent: 'space-between',
      flexWrap: 'wrap',
    });
  });
});
