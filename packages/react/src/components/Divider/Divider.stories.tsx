import type { Meta, StoryObj } from '@storybook/react-vite';
import { dividerOrientations } from '@squilp/core';
import { expect } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { variantsSnapshot } from '../snapshot';
import { Divider } from './Divider';

const meta = {
  title: 'Data display/Divider',
  component: Divider,
  argTypes: {
    orientation: { control: 'select', options: dividerOrientations },
  },
  render: (args) => (
    <Stack direction={args.orientation === 'vertical' ? 'horizontal' : 'vertical'} gap="md">
      <Text>Pool A</Text>
      <Divider {...args} />
      <Text>Pool B</Text>
    </Stack>
  ),
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('separator')).toBeVisible();
  },
};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
  },
};

export const Decorative: Story = {
  args: { decorative: true },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('separator')).toBeNull();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="lg">
      {dividerOrientations.map((orientation) => (
        <Stack key={orientation} direction={orientation === 'vertical' ? 'horizontal' : 'vertical'} gap="md">
          <Text>Pool A</Text>
          <Divider orientation={orientation} />
          <Text>Pool B</Text>
        </Stack>
      ))}
    </Stack>
  ),
};
