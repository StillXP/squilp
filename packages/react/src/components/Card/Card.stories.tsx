import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Button } from '../Button/Button';
import { ButtonGroup } from '../ButtonGroup/ButtonGroup';
import { Heading } from '../Heading/Heading';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { variantsSnapshot } from '../snapshot';
import { Card } from './Card';

const content = (
  <Stack gap="xs">
    <Heading level={3}>Pool A, court 2</Heading>
    <Text color="muted">Saturday, 9:00</Text>
  </Stack>
);

// A 16:9 block of the subtle background, standing in for a photo.
const media = <svg viewBox="0 0 16 9" role="img" aria-label="Court 2 from the stands" style={{ fill: 'var(--squilp-color-background-subtle)' }}><rect width="16" height="9" /></svg>;

const meta = {
  title: 'Data display/Card',
  component: Card,
  args: { children: content },
  decorators: [(Story) => <div style={{ maxInlineSize: '20rem' }}>{Story()}</div>],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    // A static card is no target: nothing to tab to.
    await expect(canvas.queryByRole('button')).toBeNull();
    await expect(canvas.queryByRole('link')).toBeNull();
    await expect(canvas.getByRole('heading', { name: 'Pool A, court 2' })).toBeVisible();
  },
};

export const WithActions: Story = {
  args: {
    children: (
      <Stack gap="md">
        {content}
        <ButtonGroup align="end">
          <Button variant="secondary">Edit</Button>
          <Button>Start match</Button>
        </ButtonGroup>
      </Stack>
    ),
  },
};

export const Link: Story = {
  args: { href: '#match' },
  play: async ({ canvas, userEvent }) => {
    // The whole card is one link, named by its content.
    const link = canvas.getByRole('link', { name: /Pool A, court 2/ });
    await expect(link).toHaveAttribute('href', '#match');
    await userEvent.tab();
    await expect(link).toHaveFocus();
  },
};

export const Pressable: Story = {
  args: { onPress: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const card = canvas.getByRole('button', { name: /Pool A, court 2/ });
    await userEvent.tab();
    await expect(card).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await userEvent.click(card);
    await expect(args.onPress).toHaveBeenCalledTimes(3);
  },
};

export const Media: Story = {
  args: { media, href: '#match' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Court 2 from the stands' })).toBeVisible();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  decorators: [(Story) => <div style={{ maxInlineSize: '44rem' }}>{Story()}</div>],
  render: () => (
    <Stack direction="horizontal" gap="lg" align="start">
      <Card>{content}</Card>
      <Card href="#match">{content}</Card>
      <Card media={media} href="#match">
        {content}
      </Card>
    </Stack>
  ),
};
