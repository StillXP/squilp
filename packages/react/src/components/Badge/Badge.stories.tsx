import type { Meta, StoryObj } from '@storybook/react-vite';
import { badgeSizes, badgeTones, badgeVariants } from '@squilp/core';
import { expect } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { Badge } from './Badge';

const meta = {
  title: 'Feedback/Badge',
  component: Badge,
  args: { children: 'Final' },
  argTypes: {
    tone: { control: 'select', options: badgeTones },
    variant: { control: 'select', options: badgeVariants },
    size: { control: 'select', options: badgeSizes },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Final')).toBeVisible();
  },
};

export const Live: Story = {
  args: { children: 'Live', tone: 'live', variant: 'solid' },
  play: async ({ canvas }) => {
    // The word says live, not the color alone.
    await expect(canvas.getByText('Live')).toBeVisible();
  },
};

export const StatusIcon: Story = {
  args: { children: 'Clinched', tone: 'success' },
  play: async ({ canvasElement }) => {
    // Status tones add a decorative icon; showIcon={false} hides it.
    await expect(canvasElement.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="md">
      {badgeVariants.map((variant) =>
        badgeSizes.map((size) => (
          <Stack key={`${variant}-${size}`} direction="horizontal" gap="sm" align="center">
            {badgeTones.map((tone) => (
              <Badge key={tone} tone={tone} variant={variant} size={size}>
                {tone === 'live' ? 'Live' : tone[0].toUpperCase() + tone.slice(1)}
              </Badge>
            ))}
          </Stack>
        )),
      )}
    </Stack>
  ),
};
