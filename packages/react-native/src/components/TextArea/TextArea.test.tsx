import { describe, expect, jest, test } from '@jest/globals';
import { render, screen, userEvent } from '@testing-library/react-native';
import { type ComponentRef, createRef } from 'react';
import { AccessibilityInfo, TextInput } from 'react-native';
import { theme } from '../../internal/theme.js';
import { TextArea } from './TextArea.js';

describe('TextArea', () => {
  test('is a multi-line field named by its label that returns its text', async () => {
    const onValueChange = jest.fn();
    await render(<TextArea label="Match notes" onValueChange={onValueChange} />);
    const field = screen.getByLabelText('Match notes');
    expect(field).toHaveProp('multiline', true);
    await userEvent.setup().type(field, 'Court 2');
    expect(onValueChange).toHaveBeenLastCalledWith('Court 2');
  });

  test('gives its input through ref', async () => {
    const field = createRef<ComponentRef<typeof TextInput>>();
    await render(<TextArea label="Match notes" ref={field} />);
    expect(field.current).toBeInstanceOf(TextInput);
  });

  test('is rows lines tall when empty and grows to maxRows', async () => {
    await render(<TextArea label="Match notes" rows={2} maxRows={5} />);
    const style = Object.assign({}, ...[screen.getByLabelText('Match notes').props.style].flat(Infinity));
    const line = theme.text.body.md.lineHeight;
    const frame = 2 * (theme.space.inset.sm + theme.border.width.thick);
    expect(style.minHeight).toBe(2 * line + frame);
    expect(style.maxHeight).toBe(5 * line + frame);
  });

  test('hints the error, description, count and Required, and limits the length', async () => {
    await render(<TextArea label="Message" description="Sent as a text." maxLength={160} defaultValue="Warm up at 9." required error="Say when to arrive." />);
    const field = screen.getByLabelText('Message');
    expect(field).toHaveProp('accessibilityHint', 'Say when to arrive. Sent as a text. 13 of 160 characters. Required');
    expect(field).toHaveProp('maxLength', 160);
    // Shown, and hidden from screen readers, which hear it in the hint.
    expect(screen.getByText('13 of 160 characters', { includeHiddenElements: true })).toBeTruthy();
  });

  test('announces the characters left once near the limit, and the limit', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
    const { rerender } = await render(<TextArea label="Message" maxLength={10} value="12345678" />);
    // Nothing about the count at 8 of 10. (An earlier test's error can arrive here, so only the count is checked.)
    expect(announce.mock.calls.flat().some((words) => /left|limit/.test(String(words)))).toBe(false);
    announce.mockClear();
    await rerender(<TextArea label="Message" maxLength={10} value="123456789" />);
    expect(announce).toHaveBeenLastCalledWith('1 character left');
    await rerender(<TextArea label="Message" maxLength={10} value="1234567890" />);
    expect(announce).toHaveBeenLastCalledWith('Character limit reached');
    expect(announce).toHaveBeenCalledTimes(2);
    announce.mockRestore();
  });

  test('cannot be edited when disabled', async () => {
    await render(<TextArea label="Match notes" disabled />);
    expect(screen.getByLabelText('Match notes')).toHaveProp('editable', false);
  });
});
