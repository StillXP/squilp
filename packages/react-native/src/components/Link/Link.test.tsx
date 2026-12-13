import { describe, expect, jest, test } from '@jest/globals';
import { render, screen, userEvent } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { theme } from '../../internal/theme.js';
import { Text } from '../Text/Text.js';
import { Link } from './Link.js';

describe('Link', () => {
  test('is a link named by its text, inside a sentence', async () => {
    const onPress = jest.fn();
    await render(
      <Text>
        Pool play ends at noon. <Link href="/bracket" onPress={onPress}>View the bracket</Link>
      </Text>,
    );
    const link = screen.getByRole('link', { name: 'View the bracket' });
    expect(link).toHaveStyle({ color: theme.color.light.textAccent, textDecorationLine: 'underline' });
    await userEvent.setup().press(link);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('opens href with the system when there is no onPress', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    await render(<Link href="https://usavolleyball.org">USA Volleyball rules</Link>);
    await userEvent.setup().press(screen.getByRole('link'));
    expect(open).toHaveBeenCalledWith('https://usavolleyball.org');
    open.mockRestore();
  });

  test('says an external link opens in the browser', async () => {
    await render(
      <Link href="https://usavolleyball.org" external onPress={() => {}}>
        USA Volleyball rules
      </Link>,
    );
    expect(screen.getByRole('link', { name: 'USA Volleyball rules' })).toHaveProp('accessibilityHint', 'Opens in your browser');
  });

  test('is muted when subtle', async () => {
    await render(<Link href="/privacy" variant="subtle" onPress={() => {}}>Privacy</Link>);
    expect(screen.getByRole('link')).toHaveStyle({ color: theme.color.light.textMuted });
  });

  test('stands on its own row, at least size.target.min tall, when standalone', async () => {
    await render(<Link href="/bracket" variant="standalone" onPress={() => {}}>View the bracket</Link>);
    expect(screen.getByRole('link', { name: 'View the bracket' })).toHaveStyle({ minHeight: theme.size.target.min });
  });
});
