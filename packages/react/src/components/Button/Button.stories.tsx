import { buttonSizes, buttonVariants } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { Button } from './Button';

const meta = {
  title: 'Actions/Button',
  component: Button,
  args: { children: 'Save score', onPress: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: buttonVariants },
    size: { control: 'inline-radio', options: buttonSizes },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Save score' });
    await expect(button).toHaveAttribute('type', 'button');
    await userEvent.click(button);
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onPress).toHaveBeenCalledTimes(3);
  },
};

export const WithIcons: Story = {
  args: { children: 'Next round', iconStart: 'team', iconEnd: 'next' },
  play: async ({ canvas }) => {
    // The icons are decorative: the text alone names the button.
    await expect(canvas.getByRole('button', { name: 'Next round' })).toBeVisible();
  },
};

export const Loading: Story = {
  args: { loading: true, iconStart: 'confirm' },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Save score Loading' });
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.click(button);
    await userEvent.keyboard('{Enter}');
    await expect(args.onPress).not.toHaveBeenCalled();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Save score' });
    await expect(button).toBeDisabled();
    await userEvent.tab();
    await expect(button).not.toHaveFocus();
    await expect(args.onPress).not.toHaveBeenCalled();
  },
};

export const FullWidth: Story = {
  args: { fullWidth: true },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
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
