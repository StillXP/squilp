import type { Meta, StoryObj } from '@storybook/react-vite';
import { iconSizes, skeletonShapes } from '@squilp/core';
import { expect } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { variantsSnapshot } from '../snapshot';
import { Skeleton } from './Skeleton';

const meta = {
  title: 'Feedback/Skeleton',
  component: Skeleton,
  argTypes: {
    shape: { control: 'select', options: skeletonShapes },
    size: { control: 'select', options: iconSizes },
  },
  decorators: [(Story) => <div style={{ maxInlineSize: 'var(--squilp-size-overlay-sm)' }}>{Story()}</div>],
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { lines: 3 },
  play: async ({ canvasElement }) => {
    // Hidden from screen readers, with one bar per line.
    const skeleton = canvasElement.querySelector('[aria-hidden="true"]');
    await expect(skeleton).not.toBeNull();
    await expect(skeleton?.children).toHaveLength(3);
  },
};

export const LoadingRegion: Story = {
  render: () => (
    <section aria-busy="true" aria-label="Standings">
      <Stack direction="horizontal" gap="sm" align="center">
        <Skeleton shape="circle" size="lg" />
        <div style={{ flex: 1 }}>
          <Skeleton lines={2} />
        </div>
      </Stack>
    </section>
  ),
  play: async ({ canvas }) => {
    // The region says it is loading; the skeleton itself says nothing.
    await expect(canvas.getByRole('region', { name: 'Standings' })).toHaveAttribute('aria-busy', 'true');
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="lg">
      <Text>Text, one line and three</Text>
      <Skeleton />
      <Skeleton lines={3} />
      <Text>Block, in a box of its own size</Text>
      <div style={{ blockSize: 'var(--squilp-size-card-sm)' }}>
        <Skeleton shape="block" />
      </div>
      <Text>Circles</Text>
      <Stack direction="horizontal" gap="sm" align="center">
        {iconSizes.map((size) => (
          <Skeleton key={size} shape="circle" size={size} />
        ))}
      </Stack>
    </Stack>
  ),
};
