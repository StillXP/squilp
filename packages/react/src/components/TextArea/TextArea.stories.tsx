import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { Button } from '../Button/Button';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { TextArea } from './TextArea';

const meta = {
  title: 'Inputs/Text area',
  component: TextArea,
  args: { label: 'Match notes', onValueChange: fn() },
  decorators: [(Story) => <div style={{ maxInlineSize: '24rem' }}>{Story()}</div>],
} satisfies Meta<typeof TextArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    // The label names the field, Enter starts a new line, and changes come back as text.
    const field = canvas.getByRole('textbox', { name: 'Match notes' });
    await userEvent.tab();
    await expect(field).toHaveFocus();
    await userEvent.type(field, 'Wind from the east.{Enter}Court 2.');
    await expect(field).toHaveValue('Wind from the east.\nCourt 2.');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('Wind from the east.\nCourt 2.');
  },
};

export const Grows: Story = {
  args: { rows: 2, maxRows: 4 },
  play: async ({ canvas, userEvent }) => {
    // It starts at rows lines, grows with the text, and stops at maxRows.
    const field = canvas.getByRole('textbox', { name: 'Match notes' });
    const empty = field.getBoundingClientRect().height;
    await userEvent.type(field, 'One{Enter}Two{Enter}Three');
    await waitFor(() => expect(field.getBoundingClientRect().height).toBeGreaterThan(empty));
    const grown = field.getBoundingClientRect().height;
    await userEvent.type(field, '{Enter}Four{Enter}Five{Enter}Six{Enter}Seven');
    await waitFor(() => expect(field.getBoundingClientRect().height).toBeGreaterThan(grown));
    const most = field.getBoundingClientRect().height;
    await userEvent.type(field, '{Enter}Eight');
    await expect(field.getBoundingClientRect().height).toBe(most);
  },
};

export const Count: Story = {
  args: { label: 'Message to the team', maxLength: 20, description: 'Sent as a text.' },
  play: async ({ canvas, userEvent }) => {
    // The count is read with the field, and the characters left are said once near the limit.
    const field = canvas.getByRole('textbox', { name: 'Message to the team' });
    await expect(field).toHaveAccessibleDescription('Sent as a text. 0 of 20 characters');
    await userEvent.type(field, 'Warm up at 9, court');
    await expect(canvas.getByText('19 of 20 characters')).toBeVisible();
    // Said at 18 of 20, and not again at 19.
    await expect(canvas.getByText('2 characters left')).toBeInTheDocument();
    await userEvent.type(field, ' 2 and more');
    await expect(field).toHaveValue('Warm up at 9, court ');
    await expect(canvas.getByText('Character limit reached')).toBeInTheDocument();
  },
};

export const WithError: Story = {
  args: { required: true, error: 'Write a note for the scorekeeper.' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Match notes' });
    await expect(field).toBeInvalid();
    await expect(field).toBeRequired();
    await expect(field).toHaveAccessibleDescription('Write a note for the scorekeeper.');
  },
};

export const ErrorAppears: Story = {
  render: function Render(args) {
    const [error, setError] = useState<string>();
    return <TextArea {...args} error={error} onBlur={() => setError('Write a note for the scorekeeper.')} />;
  },
  play: async ({ canvas, userEvent }) => {
    // An error that appears on blur is in a live region, so screen readers announce it.
    const field = canvas.getByRole('textbox', { name: 'Match notes' });
    await userEvent.click(field);
    await userEvent.tab();
    const message = await canvas.findByText('Write a note for the scorekeeper.');
    await expect(message.closest('[aria-live="polite"]')).not.toBeNull();
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Court 2 lights are out.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Match notes' })).toBeDisabled();
  },
};

// ref reaches the field, for what the props do not cover, such as a toolbar
// that formats the selected text (0149).
function WithRefExample(args: Story['args']) {
  const field = useRef<HTMLTextAreaElement>(null);
  return (
    <Stack gap="sm">
      <TextArea {...args} ref={field} defaultValue="Bring two balls" />
      <Button variant="secondary" onPress={() => field.current?.select()}>
        Select all
      </Button>
    </Stack>
  );
}

export const WithRef: Story = {
  render: (args) => <WithRefExample {...args} />,
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole<HTMLTextAreaElement>('textbox', { name: 'Match notes' });
    await userEvent.click(canvas.getByRole('button', { name: 'Select all' }));
    await expect(field.selectionStart).toBe(0);
    await expect(field.selectionEnd).toBe('Bring two balls'.length);
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="lg">
      <TextArea label="Match notes" placeholder="Wind, light, anything the next team should know" />
      <TextArea label="Message to the team" description="Sent as a text." maxLength={160} defaultValue="Warm up at 9 on court 2. Bring the blue jerseys." />
      <TextArea label="Match notes" required error="Write a note for the scorekeeper." />
      <TextArea label="Match notes" disabled defaultValue="Court 2 lights are out." />
    </Stack>
  ),
};
