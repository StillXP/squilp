import { describe, expect, jest, test } from '@jest/globals';
import { render, screen, userEvent } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { theme } from '../../internal/theme.js';
import { Text } from '../Text/Text.js';
import { Card } from './Card.js';

describe('Card', () => {
  test('is a raised surface and no target on its own', async () => {
    await render(
      <Card>
        <Text>Pool A, court 2</Text>
      </Card>,
    );
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('link')).toBeNull();
  });

  test('is one button with onPress', async () => {
    const onPress = jest.fn();
    await render(
      <Card onPress={onPress}>
        <Text>Pool A, court 2</Text>
      </Card>,
    );
    const card = screen.getByRole('button');
    expect(card).toHaveStyle({ backgroundColor: theme.color.light.backgroundRaised, borderRadius: theme.radius.container, boxShadow: theme.elevation.raised });
    await userEvent.setup().press(card);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('is one link with href, opened by the system without onPress', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    await render(
      <Card href="https://example.com/match">
        <Text>Pool A, court 2</Text>
      </Card>,
    );
    await userEvent.setup().press(screen.getByRole('link'));
    expect(open).toHaveBeenCalledWith('https://example.com/match');
    open.mockRestore();
  });

  test('shows media above the content', async () => {
    await render(
      <Card media={<Text>Photo</Text>}>
        <Text>Pool A, court 2</Text>
      </Card>,
    );
    const texts = screen.getAllByText(/Photo|Pool A/).map((node) => node.props.children);
    expect(texts).toEqual(['Photo', 'Pool A, court 2']);
  });
});
