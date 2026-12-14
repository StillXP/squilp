import type { Meta, StoryObj } from '@storybook/react-vite';
import { spinnerColors, spinnerSizes } from '@squilp/core';
import { expect } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { Spinner } from './Spinner';

const meta = {
  title: 'Feedback/Spinner',
  component: Spinner,
  argTypes: {
    size: { control: 'select', options: spinnerSizes },
    color: { control: 'select', options: spinnerColors },
  },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    // An indeterminate progress bar: no value.
    const spinner = canvas.getByRole('progressbar', { name: 'Loading' });
    await expect(spinner).not.toHaveAttribute('aria-valuenow');
  },
};

export const Labelled: Story = {
  args: { label: 'Loading standings', size: 'xl' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('progressbar', { name: 'Loading standings' })).toBeVisible();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="md">
      <Stack direction="horizontal" gap="md" align="center">
        {spinnerSizes.map((size) => (
          <Spinner key={size} size={size} />
        ))}
      </Stack>
      <Stack direction="horizontal" gap="md" align="center">
        {spinnerColors.map((color) => (
          <Spinner key={color} color={color} />
        ))}
      </Stack>
    </Stack>
  ),
};
