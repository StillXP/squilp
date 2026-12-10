import { textColors, textVariants } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { Text } from './Text';

const meta = {
  title: 'Primitives/Text',
  component: Text,
  args: { children: 'Northside Spikers won the final in three sets.' },
  argTypes: {
    variant: { control: 'select', options: textVariants },
    color: { control: 'select', options: textColors },
    as: { control: 'inline-radio', options: ['p', 'span'] },
  },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const text = canvas.getByText(/Northside Spikers/);
    await expect(text.tagName).toBe('P');
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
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
      <Text>
        A span inside text keeps the paragraph:{' '}
        <Text as="span" color="accent">
          live
        </Text>
        .
      </Text>
    </Stack>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('live').tagName).toBe('SPAN');
    await expect(canvas.getByText('live').closest('p')).not.toBeNull();
  },
};
