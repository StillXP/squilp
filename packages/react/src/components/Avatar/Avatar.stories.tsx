import type { Meta, StoryObj } from '@storybook/react-vite';
import { avatarShapes, avatarSizes } from '@squilp/core';
import { expect, waitFor } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { variantsSnapshot } from '../snapshot';
import { Avatar } from './Avatar';

// A crest drawn inline, so the story needs no network.
const crest = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><rect width="8" height="8" fill="#2f6fde"/><path d="M0 8 8 0v8z" fill="#f4b740"/></svg>')}`;

const meta = {
  title: 'Data display/Avatar',
  component: Avatar,
  args: { name: 'Net Gains VC' },
  argTypes: {
    size: { control: 'select', options: avatarSizes },
    shape: { control: 'select', options: avatarShapes },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const avatar = canvas.getByRole('img', { name: 'Net Gains VC' });
    await expect(avatar).toHaveTextContent('NG');
  },
};

export const Image: Story = {
  args: { src: crest, shape: 'square' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Net Gains VC' }).tagName).toBe('IMG');
  },
};

export const BrokenImage: Story = {
  args: { src: 'data:image/png;base64,broken' },
  play: async ({ canvas }) => {
    // The initials take its place.
    await waitFor(() => expect(canvas.getByRole('img', { name: 'Net Gains VC' })).toHaveTextContent('NG'));
  },
};

export const Decorative: Story = {
  render: (args) => (
    <Stack direction="horizontal" gap="sm" align="center">
      <Avatar {...args} decorative />
      <Text>{args.name}</Text>
    </Stack>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('img')).toBeNull();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="md">
      {avatarShapes.map((shape) => (
        <Stack key={shape} direction="horizontal" gap="md" align="center">
          {avatarSizes.map((size) => (
            <Avatar key={size} name="Net Gains VC" size={size} shape={shape} />
          ))}
          <Avatar name="Spikers" src={crest} shape={shape} />
        </Stack>
      ))}
    </Stack>
  ),
};
