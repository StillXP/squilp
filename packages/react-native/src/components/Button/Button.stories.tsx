import { buttonSizes, buttonVariants } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Stack } from '../Stack/Stack';
import { Button } from './Button';

const meta = {
  title: 'Actions/Button',
  component: Button,
  args: { children: 'Save score' },
  argTypes: {
    variant: { control: 'select', options: buttonVariants },
    size: { control: 'select', options: buttonSizes },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithIcons: Story = {
  args: { children: 'Next round', iconStart: 'team', iconEnd: 'next' },
};

export const Loading: Story = {
  args: { loading: true, iconStart: 'confirm' },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const FullWidth: Story = {
  args: { fullWidth: true },
};

export const Variants: Story = {
  render: () => (
    <Stack gap="lg">
      {buttonVariants.map((variant) => (
        <Stack key={variant} direction="horizontal" gap="md" align="center" wrap>
          {buttonSizes.map((size) => (
            <Button key={size} variant={variant} size={size} iconStart="add">
              Add team
            </Button>
          ))}
          <Button variant={variant} loading>
            Saving
          </Button>
          <Button variant={variant} disabled>
            Save
          </Button>
        </Stack>
      ))}
      <Button fullWidth iconEnd="next">
        Continue
      </Button>
    </Stack>
  ),
};
