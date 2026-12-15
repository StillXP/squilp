import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fireEvent, fn } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { Slider } from './Slider';

const meta = {
  title: 'Inputs/Slider',
  component: Slider,
  args: { label: 'Points to win a set', min: 15, max: 25, defaultValue: 21, onValueChange: fn() },
  decorators: [(Story) => <div style={{ maxInlineSize: 'var(--squilp-size-overlay-sm)' }}>{Story()}</div>],
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  // Dragging and the keys are the browser's own; a change stands in for them.
  play: async ({ args, canvas }) => {
    const slider = canvas.getByRole('slider', { name: 'Points to win a set' });
    await expect(slider).toHaveValue('21');
    await expect(slider).toHaveAttribute('min', '15');
    await expect(slider).toHaveAttribute('max', '25');
    await expect(canvas.getByText('21')).toBeVisible();
    fireEvent.change(slider, { target: { value: '22' } });
    await expect(args.onValueChange).toHaveBeenLastCalledWith(22);
    await expect(canvas.getByText('22')).toBeVisible();
  },
};

export const Formatted: Story = {
  args: {
    label: 'Break between matches',
    min: 0,
    max: 30,
    step: 5,
    defaultValue: 15,
    formatValue: (minutes: number) => `${minutes} minutes`,
    description: 'Teams warm up during the break.',
  },
  play: async ({ canvas }) => {
    const slider = canvas.getByRole('slider', { name: 'Break between matches' });
    // Screen readers hear the words, not just the number.
    await expect(slider).toHaveAttribute('aria-valuetext', '15 minutes');
    await expect(slider).toHaveAccessibleDescription('Teams warm up during the break.');
    fireEvent.change(slider, { target: { value: '20' } });
    await expect(slider).toHaveAttribute('aria-valuetext', '20 minutes');
    await expect(canvas.getByText('20 minutes')).toBeVisible();
  },
};

export const Controlled: Story = {
  render: function Render(args) {
    const [points, setPoints] = useState(25);
    return (
      <Stack gap="sm">
        <Slider {...args} value={points} onValueChange={setPoints} />
        <p>Sets go to {points}.</p>
      </Stack>
    );
  },
  play: async ({ canvas }) => {
    fireEvent.change(canvas.getByRole('slider', { name: 'Points to win a set' }), { target: { value: '24' } });
    await expect(canvas.getByText('Sets go to 24.')).toBeVisible();
  },
};

export const InAForm: Story = {
  render: function Render(args) {
    const [sent, setSent] = useState('nothing');
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSent(String(new FormData(event.currentTarget).get('points')));
        }}
      >
        <Stack gap="sm">
          <Slider {...args} name="points" />
          <button type="submit">Send</button>
          <p>Sent: {sent}</p>
        </Stack>
      </form>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
    await expect(canvas.getByText('Sent: 21')).toBeVisible();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('slider', { name: 'Points to win a set' })).toBeDisabled();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="lg">
      <Slider label="At the start" min={15} max={25} />
      <Slider label="In the middle" min={15} max={25} defaultValue={21} />
      <Slider label="At the end" min={15} max={25} defaultValue={25} />
      <Slider label="With a description" min={0} max={30} step={5} defaultValue={15} formatValue={(minutes) => `${minutes} minutes`} description="Teams warm up during the break." />
      <Slider label="Disabled" min={15} max={25} defaultValue={21} disabled />
    </Stack>
  ),
};
