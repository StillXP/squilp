import { stackAligns, stackJustifies } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Text } from '../Text/Text';
import { variantsSnapshot } from '../snapshot';
import { Stack } from './Stack';

const items = (
  <>
    <Text>Northside Spikers</Text>
    <Text>Harbor Blockers</Text>
    <Text>Eastgate Aces</Text>
  </>
);

const meta = {
  title: 'Primitives/Stack',
  component: Stack,
  args: { children: items, gap: 'md' },
  argTypes: {
    direction: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
    gap: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    align: { control: 'select', options: stackAligns },
    justify: { control: 'select', options: stackJustifies },
  },
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    // Reading order follows source order.
    const names = canvas.getAllByText(/Spikers|Blockers|Aces/).map((element) => element.textContent);
    await expect(names).toEqual(['Northside Spikers', 'Harbor Blockers', 'Eastgate Aces']);
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="xl">
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((gap) => (
        <Stack key={gap} gap={gap}>
          <Text variant="label-md">Vertical, gap {gap}</Text>
          {items}
        </Stack>
      ))}
      {(['xs', 'sm', 'md', 'lg'] as const).map((gap) => (
        <Stack key={gap} direction="horizontal" gap={gap} wrap>
          <Text variant="label-md">Horizontal, gap {gap}</Text>
          {items}
        </Stack>
      ))}
      <Stack direction="horizontal" justify="between" align="center">
        <Text variant="label-md">Between</Text>
        <Text>3–1</Text>
      </Stack>
    </Stack>
  ),
};
