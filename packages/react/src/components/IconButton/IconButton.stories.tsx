import { buttonSizes, buttonVariants } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { IconButton } from './IconButton';

const meta = {
  title: 'Actions/Icon button',
  component: IconButton,
  args: { icon: 'remove', label: 'Delete team', onPress: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: buttonVariants },
    size: { control: 'inline-radio', options: buttonSizes },
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    // The label names the button; the icon is decorative.
    const button = canvas.getByRole('button', { name: 'Delete team' });
    await expect(button).toHaveAttribute('type', 'button');
    await userEvent.click(button);
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onPress).toHaveBeenCalledTimes(3);
  },
};

export const Square: Story = {
  args: { size: 'lg', variant: 'secondary' },
  play: async ({ canvas }) => {
    const box = canvas.getByRole('button').getBoundingClientRect();
    await expect(box.width).toBe(box.height);
  },
};

export const Loading: Story = {
  args: { loading: true },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Delete team Loading' });
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.click(button);
    await expect(args.onPress).not.toHaveBeenCalled();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Delete team' });
    await expect(button).toBeDisabled();
    await userEvent.tab();
    await expect(button).not.toHaveFocus();
    await expect(args.onPress).not.toHaveBeenCalled();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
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
