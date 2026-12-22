import type { Meta, StoryObj } from '@storybook/react-vite';
import { badgeSizes, badgeTones } from '@squilp/core';
import { useState } from 'react';
import { expect, fn, userEvent } from 'storybook/test';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { Tag } from './Tag';

const meta = {
  title: 'Data display/Tag',
  component: Tag,
  args: { children: 'Division 1' },
  argTypes: {
    tone: { control: 'select', options: badgeTones },
    size: { control: 'select', options: badgeSizes },
  },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Division 1')).toBeVisible();
    await expect(canvas.queryByRole('button')).toBeNull();
  },
};

export const Removable: Story = {
  args: { onRemove: fn() },
  play: async ({ args, canvas }) => {
    const remove = canvas.getByRole('button', { name: 'Remove Division 1' });
    await userEvent.tab();
    await expect(remove).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onRemove).toHaveBeenCalledOnce();
  },
};

// A result that goes somewhere, such as where a team plays next (0147). The
// label adds the team, since the tag sits beside its name.
export const Link: Story = {
  args: { children: 'Gold bracket', tone: 'success', size: 'sm', href: '#gold', label: 'Net Gains advances to Gold bracket', onPress: fn() },
  play: async ({ args, canvas }) => {
    const link = canvas.getByRole('link', { name: 'Net Gains advances to Gold bracket' });
    await expect(link).toHaveAttribute('href', '#gold');
    await expect(canvas.queryByRole('button')).toBeNull();
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onPress).toHaveBeenCalledOnce();
    // A small tag's target still reaches size.target.min (WCAG 2.5.8).
    const reach = getComputedStyle(link, '::after').blockSize;
    await expect(parseFloat(reach)).toBeGreaterThanOrEqual(24);
  },
};

export const Button: Story = {
  args: { children: 'Gold bracket', tone: 'success', onPress: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Gold bracket' }));
    await expect(args.onPress).toHaveBeenCalledOnce();
    await expect(canvas.queryByRole('link')).toBeNull();
  },
};

const filters = ['Division 1', 'Women', 'Saturday'];

export const Filters: Story = {
  render: () => {
    const [shown, setShown] = useState(filters);
    return (
      <Stack direction="horizontal" gap="sm" wrap>
        {shown.map((filter) => (
          <Tag key={filter} onRemove={() => setShown((current) => current.filter((item) => item !== filter))}>
            {filter}
          </Tag>
        ))}
      </Stack>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Women' }));
    await expect(canvas.queryByText('Women')).toBeNull();
    await expect(canvas.getAllByRole('button')).toHaveLength(2);
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="md">
      {badgeSizes.map((size) => (
        <Stack key={size} direction="horizontal" gap="sm" wrap>
          {badgeTones.map((tone) => (
            <Tag key={tone} tone={tone} size={size} onRemove={() => {}}>
              {tone}
            </Tag>
          ))}
          {badgeTones.map((tone) => (
            <Tag key={`${tone} link`} tone={tone} size={size} href="#">
              {tone}
            </Tag>
          ))}
        </Stack>
      ))}
    </Stack>
  ),
};
