import { headingLevels, headingSizes } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { Heading } from './Heading';

const meta = {
  title: 'Primitives/Heading',
  component: Heading,
  args: { children: 'Spring league bracket', level: 1 },
  argTypes: {
    level: { control: 'select', options: headingLevels },
    size: { control: 'select', options: headingSizes },
  },
} satisfies Meta<typeof Heading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Spring league bracket' })).toBeVisible();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="md">
      {headingLevels.map((level) => (
        <Heading key={level} level={level}>
          Level {level}, its default size
        </Heading>
      ))}
      <Heading level={2} size="display">
        25–23
      </Heading>
    </Stack>
  ),
  play: async ({ canvas }) => {
    for (const level of headingLevels) {
      await expect(canvas.getAllByRole('heading', { level }).length).toBeGreaterThan(0);
    }
  },
};
