import { describe, expect, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { SquilpProvider } from '../../SquilpProvider.js';
import { theme } from '../../internal/theme.js';
import { Text } from './Text.js';

describe('Text', () => {
  test('sets body-md in the default color', async () => {
    await render(<Text>Set 1</Text>);
    expect(screen.getByText('Set 1')).toHaveStyle({ ...theme.text.body.md, color: theme.color.light.textDefault });
  });

  test('sets the chosen text style and color role', async () => {
    await render(
      <Text variant="caption" color="danger">
        Couldn't save
      </Text>,
    );
    expect(screen.getByText("Couldn't save")).toHaveStyle({ ...theme.text.caption, color: theme.color.light.textDanger });
  });

  test('draws in the color mode the provider sets', async () => {
    await render(
      <SquilpProvider colorMode="high-contrast">
        <Text color="muted">Final</Text>
      </SquilpProvider>,
    );
    expect(screen.getByText('Final')).toHaveStyle({ color: theme.color['high-contrast'].textMuted });
  });

  test('keeps font scaling on', async () => {
    await render(<Text>Scales</Text>);
    expect(screen.getByText('Scales').props.allowFontScaling).not.toBe(false);
  });
});
