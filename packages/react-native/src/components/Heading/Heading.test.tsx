import { describe, expect, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { theme } from '../../internal/theme.js';
import { Heading } from './Heading.js';

describe('Heading', () => {
  test('is a header to assistive tech', async () => {
    await render(<Heading level={1}>Bracket</Heading>);
    expect(screen.getByRole('heading', { name: 'Bracket' })).toBeOnTheScreen();
  });

  test('takes its size from its level', async () => {
    await render(<Heading level={3}>Round 2</Heading>);
    expect(screen.getByRole('heading')).toHaveStyle(theme.text.heading.md);
  });

  test('takes a size apart from its level', async () => {
    await render(
      <Heading level={2} size="display">
        25
      </Heading>,
    );
    expect(screen.getByRole('heading')).toHaveStyle({ ...theme.text.display, color: theme.color.light.textDefault });
  });
});
