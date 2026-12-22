import { selectSizes } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { Button } from '../Button/Button';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { DatePicker } from './DatePicker';

const meta = {
  title: 'Inputs/Date picker',
  component: DatePicker,
  args: { label: 'Match day', locale: 'en-US', onValueChange: fn() },
  argTypes: { size: { control: 'inline-radio', options: selectSizes } },
  decorators: [(Story) => <div style={{ maxInlineSize: '24rem', minBlockSize: '30rem' }}>{Story()}</div>],
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Match day' });
    await expect(field).toHaveAccessibleDescription(/^For example, 9\/13\/\d{4}\.$/);
    // The whole job can be done by typing; nothing moves until people leave.
    await userEvent.type(field, '9/13/2026');
    await expect(field).toHaveValue('9/13/2026');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('2026-09-13');
    await userEvent.tab();
    await expect(field).toHaveValue('September 13, 2026');
    await expect(canvas.getByRole('button', { name: 'Choose date for Match day, September 13, 2026' })).toHaveFocus();
    // What it wrote out can be edited in place.
    await userEvent.type(field, '{Backspace}7');
    await userEvent.tab();
    await expect(field).toHaveValue('September 13, 2027');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('2027-09-13');
  },
};

export const ChoosingByKeyboard: Story = {
  args: { defaultValue: '2026-09-13' },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Choose date for Match day, September 13, 2026' });
    button.focus();
    await userEvent.click(button);
    await canvas.findByRole('dialog', { name: 'Choose date for Match day' });
    const day = (name: string) => canvas.getByRole('button', { name });
    await waitFor(() => expect(day('Sunday, September 13, 2026, selected')).toHaveFocus());
    await expect(canvas.getByRole('grid', { name: 'September 2026' })).toBeVisible();
    await userEvent.keyboard('{ArrowRight}{ArrowDown}');
    await expect(day('Monday, September 21, 2026')).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(day('Saturday, September 26, 2026')).toHaveFocus();
    await userEvent.keyboard('{Home}{ArrowUp}{ArrowLeft}');
    await expect(day('Saturday, September 12, 2026')).toHaveFocus();
    await userEvent.keyboard('{PageDown}');
    await expect(day('Monday, October 12, 2026')).toHaveFocus();
    await userEvent.keyboard('{PageUp}{PageUp}');
    await expect(day('Wednesday, August 12, 2026')).toHaveFocus();
    await userEvent.keyboard('{Shift>}{PageDown}{/Shift}');
    await expect(day('Thursday, August 12, 2027')).toHaveFocus();
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('2027-08-12');
    await expect(canvas.getByRole('textbox', { name: 'Match day' })).toHaveValue('August 12, 2027');
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
    await expect(canvas.getByRole('button', { name: 'Choose date for Match day, August 12, 2027' })).toHaveFocus();
  },
};

export const ChoosingWithThePointer: Story = {
  args: { defaultValue: '2026-09-13' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Choose date/ }));
    // The month buttons keep focus, so they can be pressed again.
    const next = await canvas.findByRole('button', { name: 'Next month' });
    await userEvent.click(next);
    await userEvent.click(next);
    await expect(next).toHaveFocus();
    await expect(canvas.getByRole('grid', { name: 'November 2026' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Saturday, November 7, 2026' }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith('2026-11-07');
  },
};

export const Escape: Story = {
  args: { defaultValue: '2026-09-13' },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: /^Choose date/ });
    await userEvent.click(button);
    await waitFor(() => expect(canvas.getByRole('button', { name: /selected$/ })).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}{Escape}');
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(button).toHaveFocus());
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

export const Limits: Story = {
  args: { min: '2026-09-10', max: '2026-09-20', description: 'During the September league' },
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Match day' });
    await expect(field).toHaveAccessibleDescription('During the September league. For example, 9/13/2026.');
    await userEvent.type(field, '9/21/2026');
    await expect(field).toBeValid();
    await userEvent.tab();
    await expect(field).toBeInvalid();
    await expect(field).toHaveValue('9/21/2026');
    await expect(canvas.getByText('Enter a date on or before September 20, 2026.')).toBeVisible();
    await expect(args.onValueChange).not.toHaveBeenCalledWith('2026-09-21');
    // The keys stop at the limits, and a day outside them cannot be chosen.
    await userEvent.click(canvas.getByRole('button', { name: /^Choose date/ }));
    await canvas.findByRole('dialog');
    await userEvent.keyboard('{PageDown}');
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Sunday, September 20, 2026' })).toHaveFocus());
    const outside = canvas.getByRole('button', { name: 'Monday, September 21, 2026' });
    await expect(outside).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(outside);
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

export const NotADate: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Match day' });
    await userEvent.type(field, '2/30/2026');
    await userEvent.tab();
    await expect(field).toHaveValue('2/30/2026');
    await expect(canvas.getByText(/^Enter a real date, with the year in full, such as 9\/13\/\d{4}\.$/)).toBeVisible();
    await expect(args.onValueChange).not.toHaveBeenCalled();
    // The message goes as soon as the text is a date.
    await userEvent.clear(field);
    await userEvent.type(field, '2/28/2026');
    await expect(field).toBeValid();
    await expect(args.onValueChange).toHaveBeenLastCalledWith('2026-02-28');
  },
};

export const WithError: Story = {
  args: { required: true, error: 'Enter the day of the match.' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Match day' });
    await expect(field).toBeRequired();
    await expect(field).toBeInvalid();
    await expect(field).toHaveAccessibleDescription(/Enter the day of the match\.$/);
  },
};

function Controlled() {
  const [day, setDay] = useState('2026-09-13');
  return (
    <Stack gap="sm">
      <DatePicker label="Match day" locale="en-GB" value={day} onValueChange={setDay} />
      <Button variant="secondary" onPress={() => setDay('2026-10-04')}>
        Move to 4 October
      </Button>
    </Stack>
  );
}

export const ControlledInAnotherOrder: Story = {
  render: () => <Controlled />,
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Match day' });
    await expect(field).toHaveValue('13 September 2026');
    await userEvent.clear(field);
    await userEvent.type(field, '3/4/2027');
    await userEvent.tab();
    await expect(field).toHaveValue('3 April 2027');
    // A date the parent sets replaces what was typed.
    await userEvent.click(canvas.getByRole('button', { name: 'Move to 4 October' }));
    await expect(field).toHaveValue('4 October 2026');
  },
};

export const InAForm: Story = {
  render: function Render(args) {
    const [sent, setSent] = useState('');
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSent(String(new FormData(event.currentTarget).get('day')));
        }}
      >
        <Stack gap="sm">
          <DatePicker {...args} name="day" defaultValue="2026-09-13" />
          <button type="submit">Send</button>
          <p>Sent: {sent}</p>
        </Stack>
      </form>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
    await expect(canvas.getByText('Sent: 2026-09-13')).toBeVisible();
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: '2026-09-13' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Match day' })).toBeDisabled();
    await expect(canvas.queryByRole('button')).toBeNull();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="lg">
      {selectSizes.map((size) => (
        <DatePicker key={size} label={`Match day, ${size}`} size={size} locale="en-US" min="2026-01-01" />
      ))}
      <DatePicker label="Match day" required locale="en-US" min="2026-01-01" error="Enter the day of the match." />
      <DatePicker label="Match day" disabled locale="en-US" min="2026-01-01" defaultValue="2026-09-13" />
      <OpenCalendar />
    </Stack>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Choose date for Season start, September 13, 2026' }));
    await expect(await canvas.findByRole('dialog')).toBeVisible();
  },
};

// Drawn open, with days before the limit struck through. The space under it
// keeps the calendar inside the snapshot.
function OpenCalendar() {
  return (
    <div style={{ minBlockSize: '28rem' }}>
      <DatePicker label="Season start" locale="en-US" min="2026-09-05" defaultValue="2026-09-13" />
    </div>
  );
}
