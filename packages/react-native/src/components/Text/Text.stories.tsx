import { textColors, textVariants } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Stack } from '../Stack/Stack';
import { Text } from './Text';

const meta = {
  title: 'Primitives/Text',
  component: Text,
  args: { children: 'Northside Spikers won the final in three sets.' },
  argTypes: {
    variant: { control: 'select', options: textVariants },
    color: { control: 'select', options: textColors },
  },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// Screenshotted for the docs in light and dark (0061).
export const Variants: Story = {
  render: () => (
    <Stack gap="md">
      {textVariants.map((variant) => (
        <Text key={variant} variant={variant}>
          {variant}: Set 3 went to 15–13.
        </Text>
      ))}
      {textColors.map((color) => (
        <Text key={color} color={color}>
          {color}: Northside Spikers
        </Text>
      ))}
    </Stack>
  ),
};
