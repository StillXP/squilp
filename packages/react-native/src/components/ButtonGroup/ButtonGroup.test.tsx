import { describe, expect, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { theme } from '../../internal/theme.js';
import { Button } from '../Button/Button.js';
import { ButtonGroup } from './ButtonGroup.js';

// The group is not an accessibility element itself, or iOS would read it as
// one, so these tests find it by its label or as the root view.
describe('ButtonGroup', () => {
  test('is a group, named by its label, holding its buttons', async () => {
    await render(
      <ButtonGroup label="Score actions">
        <Button variant="secondary">Cancel</Button>
        <Button>Save score</Button>
      </ButtonGroup>,
    );
    expect(screen.getByLabelText('Score actions')).toHaveProp('role', 'group');
    expect(screen.getAllByRole('button')).toHaveLength(2);
  });

  test('wraps with the stack and inline gaps, and lines up at the end when asked', async () => {
    await render(
      <ButtonGroup align="end">
        <Button>Save score</Button>
      </ButtonGroup>,
    );
    expect(screen.root).toHaveStyle({ flexWrap: 'wrap', justifyContent: 'flex-end', rowGap: theme.space.stack.sm, columnGap: theme.space.inline.sm });
  });
});
