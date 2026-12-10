import { iconColors, iconNames, iconSizes } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { variantsSnapshot } from '../snapshot';
import { Icon } from './Icon';

const meta = {
  title: 'Primitives/Icon',
  component: Icon,
  args: { name: 'favorite' },
  argTypes: {
    name: { control: 'select', options: iconNames },
    size: { control: 'inline-radio', options: iconSizes },
    color: { control: 'select', options: iconColors },
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    // Decorative: hidden from assistive tech and never focusable.
    const svg = canvasElement.querySelector('svg');
    await expect(svg).toHaveAttribute('aria-hidden', 'true');
    await expect(svg).toHaveAttribute('focusable', 'false');
  },
};

export const Labeled: Story = {
  args: { name: 'error', label: 'Error', color: 'danger' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Error' })).toBeVisible();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="lg">
      <Stack direction="horizontal" gap="md" align="center">
        {iconSizes.map((size) => (
          <Icon key={size} name="team" size={size} />
        ))}
        <Icon name="favorite" filled />
      </Stack>
      <Stack direction="horizontal" gap="md" wrap>
        {iconColors.map((color) => (
          <Icon key={color} name="info" color={color} />
        ))}
      </Stack>
      <Stack direction="horizontal" gap="md" wrap>
        {iconNames.map((name) => (
          <Icon key={name} name={name} />
        ))}
      </Stack>
      <Text color="success">
        <Icon name="success" /> Saved: the icon takes the text's color.
      </Text>
    </Stack>
  ),
};
