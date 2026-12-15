import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Slider } from './Slider.js';

const action = (actionName: string) => ({ nativeEvent: { actionName } });

describe('Slider', () => {
  test('is adjustable, named by its label, and moves a step with each swipe', async () => {
    const onValueChange = jest.fn();
    await render(<Slider label="Points to win a set" min={15} max={25} defaultValue={21} onValueChange={onValueChange} />);
    const slider = screen.getByRole('adjustable', { name: 'Points to win a set' });
    expect(slider).toHaveProp('accessibilityValue', { min: 15, max: 25, now: 21, text: '21' });
    await fireEvent(slider, 'accessibilityAction', action('increment'));
    expect(onValueChange).toHaveBeenLastCalledWith(22);
    await fireEvent(slider, 'accessibilityAction', action('decrement'));
    await fireEvent(slider, 'accessibilityAction', action('decrement'));
    expect(onValueChange).toHaveBeenLastCalledWith(20);
  });

  test('stops at the ends, and says formatValue\'s words', async () => {
    const onValueChange = jest.fn();
    await render(
      <Slider label="Break between matches" max={30} step={5} defaultValue={30} formatValue={(minutes) => `${minutes} minutes`} onValueChange={onValueChange} />,
    );
    const slider = screen.getByRole('adjustable', { name: 'Break between matches' });
    expect(slider).toHaveProp('accessibilityValue', { min: 0, max: 30, now: 30, text: '30 minutes' });
    await fireEvent(slider, 'accessibilityAction', action('increment'));
    expect(onValueChange).not.toHaveBeenCalled();
    // Shown above the track; screen readers hear it through the value instead.
    expect(screen.getByText('30 minutes', { includeHiddenElements: true })).toBeTruthy();
  });

  test('follows a finger along the track', async () => {
    const onValueChange = jest.fn();
    await render(<Slider label="Points to win a set" min={15} max={25} onValueChange={onValueChange} />);
    const slider = screen.getByRole('adjustable', { name: 'Points to win a set' });
    // 220 wide with a 20 thumb: its center runs from 10 to 210.
    await fireEvent(slider, 'layout', { nativeEvent: { layout: { width: 220, height: 44 } } });
    await fireEvent(slider, 'responderGrant', { nativeEvent: { pageX: 110, locationX: 110 } });
    expect(onValueChange).toHaveBeenLastCalledWith(20);
    await fireEvent(slider, 'responderMove', { nativeEvent: { pageX: 400 } });
    expect(onValueChange).toHaveBeenLastCalledWith(25);
  });

  test('does nothing when disabled', async () => {
    const onValueChange = jest.fn();
    await render(<Slider label="Points to win a set" min={15} max={25} disabled onValueChange={onValueChange} />);
    await fireEvent(screen.getByRole('adjustable', { name: 'Points to win a set' }), 'accessibilityAction', action('increment'));
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
