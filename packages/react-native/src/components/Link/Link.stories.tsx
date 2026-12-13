import { linkVariants } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { Link } from './Link';

const meta = {
  title: 'Actions/Link',
  component: Link,
  args: { children: 'View the bracket', href: 'https://example.com/bracket', onPress: () => {} },
  argTypes: { variant: { control: 'select', options: linkVariants } },
  decorators: [
    (Story) => (
      <Text>
        Pool play ends at noon. <Story /> to see who plays next.
      </Text>
    ),
  ],
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Subtle: Story = {
  args: { variant: 'subtle' },
};

export const External: Story = {
  args: { children: 'USA Volleyball rules', href: 'https://usavolleyball.org', external: true, onPress: undefined },
};

export const Standalone: Story = {
  args: { variant: 'standalone' },
  decorators: [(Story) => <Stack>{Story()}</Stack>],
};
