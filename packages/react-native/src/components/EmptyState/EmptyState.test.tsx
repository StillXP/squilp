import { describe, expect, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { Button } from '../Button/Button.js';
import { EmptyState } from './EmptyState.js';

describe('EmptyState', () => {
  test('has a heading, a sentence and an action', async () => {
    await render(<EmptyState title="No teams in this division" description="Add the first team to start the pool." icon="team" action={<Button onPress={() => {}}>Add a team</Button>} />);
    expect(screen.getByRole('heading', { name: 'No teams in this division' })).toBeTruthy();
    expect(screen.getByText('Add the first team to start the pool.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add a team' })).toBeTruthy();
  });
});
