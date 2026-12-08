import { describe, expect, jest, test } from '@jest/globals';
import { render, screen, userEvent } from '@testing-library/react-native';
import { Pressable, Text, View } from 'react-native';

// Proves the native test harness before any component exists (0061): role and
// name queries, presses, and elements hidden from assistive tech.
function Fixture({ onPress }: { onPress: () => void }) {
  return (
    <View>
      <Text role="heading">Squilp</Text>
      <Pressable role="button" aria-label="Save score" onPress={onPress}>
        <Text>Save</Text>
      </Pressable>
      <View aria-hidden>
        <Text>Decoration</Text>
      </View>
    </View>
  );
}

describe('native test harness', () => {
  test('finds elements by role and accessible name', async () => {
    await render(<Fixture onPress={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Squilp' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Save score' })).toBeOnTheScreen();
  });

  test('presses a button', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await render(<Fixture onPress={onPress} />);
    await user.press(screen.getByRole('button', { name: 'Save score' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('leaves out elements hidden from assistive tech', async () => {
    await render(<Fixture onPress={() => {}} />);
    expect(screen.queryByText('Decoration')).toBeNull();
    expect(screen.getByText('Decoration', { includeHiddenElements: true })).toBeOnTheScreen();
  });
});
