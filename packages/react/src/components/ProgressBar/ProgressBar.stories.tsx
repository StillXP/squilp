import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';
import { Button } from '../Button/Button';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { ProgressBar } from './ProgressBar';

const meta = {
  title: 'Feedback/ProgressBar',
  component: ProgressBar,
  args: { label: 'Uploading roster', value: 40 },
  decorators: [(Story) => <div style={{ maxInlineSize: 'var(--squilp-size-overlay-sm)' }}>{Story()}</div>],
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('progressbar', { name: 'Uploading roster' });
    await expect(bar).toHaveAttribute('aria-valuenow', '40');
    await expect(bar).toHaveAttribute('aria-valuemax', '100');
    await expect(bar).toHaveAttribute('aria-valuetext', '40%');
    await expect(canvas.getByText('40%')).toBeVisible();
  },
};

export const Formatted: Story = {
  args: {
    label: 'Matches played',
    value: 3,
    max: 8,
    formatValue: (value: number, max: number) => `${value} of ${max} matches`,
    description: 'Pool play, Saturday.',
  },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('progressbar', { name: 'Matches played' });
    await expect(bar).toHaveAttribute('aria-valuetext', '3 of 8 matches');
    await expect(bar).toHaveAccessibleDescription('Pool play, Saturday.');
  },
};

export const Growing: Story = {
  render: function Render(args) {
    const [value, setValue] = useState(0);
    return (
      <Stack gap="sm">
        <ProgressBar {...args} value={value} />
        <Button onPress={() => setValue((now) => Math.min(100, now + 25))}>Upload more</Button>
      </Stack>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Upload more' }));
    await expect(canvas.getByRole('progressbar', { name: 'Uploading roster' })).toHaveAttribute('aria-valuenow', '25');
  },
};

export const OutOfRange: Story = {
  args: { value: 140 },
  play: async ({ canvas }) => {
    // Values past the ends stop at them.
    await expect(canvas.getByRole('progressbar', { name: 'Uploading roster' })).toHaveAttribute('aria-valuenow', '100');
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="lg">
      <ProgressBar label="Not started" value={0} />
      <ProgressBar label="Under way" value={40} />
      <ProgressBar label="Done" value={100} />
      <ProgressBar label="Matches played" value={3} max={8} formatValue={(value, max) => `${value} of ${max} matches`} description="Pool play, Saturday." />
    </Stack>
  ),
};
