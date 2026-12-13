import { linkVariants } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { variantsSnapshot } from '../snapshot';
import { Link } from './Link';

const meta = {
  title: 'Actions/Link',
  component: Link,
  args: { children: 'View the bracket', href: '#bracket' },
  argTypes: {
    variant: { control: 'inline-radio', options: linkVariants },
  },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Text>
      Pool play ends at noon. <Link {...args} /> to see who plays next.
    </Text>
  ),
  play: async ({ canvas, userEvent }) => {
    // A link is named by its text and reached with Tab.
    const link = canvas.getByRole('link', { name: 'View the bracket' });
    await expect(link).toHaveAttribute('href', '#bracket');
    await expect(link).not.toHaveAttribute('target');
    await userEvent.tab();
    await expect(link).toHaveFocus();
  },
};

export const Standalone: Story = {
  args: { variant: 'standalone' },
  play: async ({ canvas }) => {
    // The next arrow is decorative: the name stays the text.
    await expect(canvas.getByRole('link', { name: 'View the bracket' })).toBeVisible();
  },
};

export const External: Story = {
  args: { children: 'USA Volleyball rules', href: 'https://usavolleyball.org', external: true },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'USA Volleyball rules (opens in a new tab)' });
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  },
};

export const OnPress: Story = {
  args: { onPress: fn() },
  play: async ({ args, canvas, userEvent }) => {
    // onPress replaces following href, by pointer and by Enter.
    const link = canvas.getByRole('link', { name: 'View the bracket' });
    await userEvent.click(link);
    link.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onPress).toHaveBeenCalledTimes(2);
    await expect(window.location.hash).not.toBe('#bracket');
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="lg">
      <Text>
        Pool play ends at noon. <Link href="#bracket">View the bracket</Link> to see who plays next.
      </Text>
      <Text>
        Read the <Link href="https://usavolleyball.org" external>USA Volleyball rules</Link> before the first match.
      </Text>
      <Link href="#bracket" variant="standalone">
        View the bracket
      </Link>
      <Text variant="body-sm" color="muted">
        Scores update every minute. <Link href="#privacy" variant="subtle">Privacy</Link>
      </Text>
    </Stack>
  ),
};
