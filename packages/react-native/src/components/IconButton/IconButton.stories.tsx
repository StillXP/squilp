import { buttonSizes, buttonVariants } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Stack } from '../Stack/Stack';
import { IconButton } from './IconButton';

const meta = {
  title: 'Actions/Icon button',
  component: IconButton,
  args: { icon: 'remove', label: 'Delete team' },
  argTypes: {
    variant: { control: 'select', options: buttonVariants },
    size: { control: 'select', options: buttonSizes },
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Loading: Story = {
  args: { loading: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Variants: Story = {
  render: () => (
    <Stack gap="lg">
      {buttonVariants.map((variant) => (
        <Stack key={variant} direction="horizontal" gap="md" align="center">
          {buttonSizes.map((size) => (
            <IconButton key={size} variant={variant} size={size} icon="add" label="Add team" />
          ))}
          <IconButton variant={variant} icon="add" label="Add team" loading />
          <IconButton variant={variant} icon="add" label="Add team" disabled />
        </Stack>
      ))}
    </Stack>
  ),
};
