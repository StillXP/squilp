import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { TopAppBar } from './TopAppBar.js';

// Opening a Modal can take longer than Jest's 5 seconds on CI, as in Menu's tests.
jest.setTimeout(20_000);

describe('TopAppBar', () => {
  test('shows the title as a header, and goes back', async () => {
    const onBack = jest.fn();
    await render(<TopAppBar title="Pool A" onBack={onBack} />);
    expect(screen.getByRole('heading', { name: 'Pool A' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  test('runs its actions and opens its menu', async () => {
    const share = jest.fn();
    const remove = jest.fn();
    await render(
      <TopAppBar
        title="Pool A"
        actions={[{ key: 'share', icon: 'share', label: 'Share pool', onPress: share }]}
        menu={[{ key: 'delete', label: 'Delete pool', danger: true, onPress: remove }]}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Share pool' }));
    expect(share).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByRole('button', { name: 'More actions' }));
    await fireEvent.press(screen.getByRole('menuitem', { name: 'Delete pool' }));
    expect(remove).toHaveBeenCalledTimes(1);
  });
});
