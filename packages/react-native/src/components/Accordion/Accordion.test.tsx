import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from '../Text/Text.js';
import { Accordion } from './Accordion.js';

const items = [
  { value: 'format', title: 'Format', content: <Text>Pool play on Saturday.</Text> },
  { value: 'scoring', title: 'Scoring', content: <Text>Best of three sets.</Text> },
  { value: 'refunds', title: 'Refunds', content: <Text>Full refunds.</Text>, disabled: true },
];

describe('Accordion', () => {
  test('opens a section when its title is pressed, and says so', async () => {
    const onValueChange = jest.fn();
    await render(<Accordion items={items} onValueChange={onValueChange} />);
    const format = screen.getByRole('button', { name: 'Format' });
    expect(format.props.accessibilityState).toMatchObject({ expanded: false });
    expect(screen.queryByText('Pool play on Saturday.')).toBeNull();
    await fireEvent.press(format);
    expect(screen.getByRole('button', { name: 'Format' }).props.accessibilityState).toMatchObject({ expanded: true });
    expect(screen.getByText('Pool play on Saturday.')).toBeTruthy();
    expect(onValueChange).toHaveBeenLastCalledWith(['format']);
  });

  test('keeps several open, and a disabled one as it is', async () => {
    const onValueChange = jest.fn();
    await render(<Accordion items={items} defaultValue={['format', 'scoring']} onValueChange={onValueChange} />);
    expect(screen.getByText('Best of three sets.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Refunds' }));
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
