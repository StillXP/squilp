import { stackAligns, stackJustifies } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Text } from '../Text/Text';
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
    direction: { control: 'select', options: ['vertical', 'horizontal'] },
    gap: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    align: { control: 'select', options: stackAligns },
    justify: { control: 'select', options: stackJustifies },
  },
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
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
