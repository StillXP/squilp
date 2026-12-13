import type { Meta, StoryObj } from '@storybook/react-native';
import { Heading } from '../Heading/Heading';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { Card } from './Card';

const meta = {
  title: 'Data display/Card',
  component: Card,
  args: {
    children: (
      <Stack gap="xs">
        <Heading level={3}>Pool A, court 2</Heading>
        <Text color="muted">Saturday, 9:00</Text>
      </Stack>
    ),
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Pressable: Story = {
  args: { onPress: () => {} },
};

export const Link: Story = {
  args: { href: 'https://example.com/match', onPress: () => {} },
};
