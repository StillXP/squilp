import { describe, expect, jest, test } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { useWindowDimensions } from 'react-native';
import { useControllableState } from './useControllableState.js';
import { useSizeClass } from './useSizeClass.js';

jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: jest.fn() }));
const dimensions = useWindowDimensions as jest.MockedFunction<typeof useWindowDimensions>;

describe('useControllableState', () => {
  test('keeps its own value from defaultValue', async () => {
    const onChange = jest.fn();
    const { result } = await renderHook(() => useControllableState({ defaultValue: false, onChange }));
    expect(result.current[0]).toBe(false);
    await act(() => result.current[1](true));
    expect(result.current[0]).toBe(true);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  test('follows value when controlled, and only asks to change', async () => {
    const onChange = jest.fn();
    const { result } = await renderHook(() => useControllableState({ value: false, defaultValue: true, onChange }));
    expect(result.current[0]).toBe(false);
    await act(() => result.current[1](true));
    expect(result.current[0]).toBe(false);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  test('does not call onChange for the same value', async () => {
    const onChange = jest.fn();
    const { result } = await renderHook(() => useControllableState({ defaultValue: 'a', onChange }));
    await act(() => result.current[1]('a'));
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('useSizeClass', () => {
  test.each([
    [375, 'compact'],
    [700, 'medium'],
    [1180, 'expanded'],
  ])('a window %i wide is %s', async (width, sizeClass) => {
    dimensions.mockReturnValue({ width, height: 800, scale: 2, fontScale: 1 });
    const { result } = await renderHook(() => useSizeClass());
    expect(result.current).toBe(sizeClass);
  });
});
