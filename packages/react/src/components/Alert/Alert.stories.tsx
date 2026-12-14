import type { Meta, StoryObj } from '@storybook/react-vite';
import { alertTones } from '@squilp/core';
import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { Button } from '../Button/Button';
import { Link } from '../Link/Link';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { Alert } from './Alert';

const meta = {
  title: 'Feedback/Alert',
  component: Alert,
  args: { title: 'Match moved', children: 'Hawks against Owls now plays on court 3 at 7 pm.' },
  argTypes: { tone: { control: 'select', options: alertTones } },
  decorators: [(Story) => <div style={{ maxInlineSize: 'var(--squilp-size-overlay-md)' }}>{Story()}</div>],
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    // Not a live region unless announce is set: it was there from the start.
    await expect(canvas.queryByRole('status')).toBeNull();
    await expect(canvas.getByText('Match moved')).toBeVisible();
  },
};

export const Announced: Story = {
  render: function Render(args) {
    const [saved, setSaved] = useState(false);
    return (
      <Stack gap="sm">
        <Button onPress={() => setSaved(true)}>Save roster</Button>
        {saved && (
          <Alert {...args} tone="success" title="Roster saved" announce>
            Twelve players are on the Hawks roster.
          </Alert>
        )}
      </Stack>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save roster' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Roster saved');
  },
};

export const Interrupting: Story = {
  args: { tone: 'danger', title: 'Scores not sent', children: 'Check your connection and try again.', announce: true },
  play: async ({ canvas }) => {
    // Danger and warning interrupt, as role alert.
    await expect(canvas.getByRole('alert')).toHaveTextContent('Scores not sent');
  },
};

export const Dismissible: Story = {
  args: { onDismiss: fn(), action: <Link href="#schedule">See the schedule</Link> },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss' }));
    await expect(args.onDismiss).toHaveBeenCalledOnce();
    await expect(canvas.getByRole('link', { name: 'See the schedule' })).toBeVisible();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="md">
      {alertTones.map((tone) => (
        <Alert key={tone} tone={tone} title={tone[0].toUpperCase() + tone.slice(1)} onDismiss={() => {}}>
          A sentence or two about what happened and what to do.
        </Alert>
      ))}
      <Alert>An alert with no title.</Alert>
    </Stack>
  ),
};
