import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { Text } from '../Text/Text';
import { variantsSnapshot } from '../snapshot';
import { Accordion } from './Accordion';

const items = [
  { value: 'format', title: 'Format', content: <Text>Pool play on Saturday, then single elimination on Sunday.</Text> },
  { value: 'scoring', title: 'Scoring', content: <Text>Best of three sets to 25, the third to 15. Win by two.</Text> },
  { value: 'refunds', title: 'Refunds', content: <Text>Full refunds until the schedule is published.</Text>, disabled: true },
];

const meta = {
  title: 'Data display/Accordion',
  component: Accordion,
  args: { items, onValueChange: fn() },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas }) => {
    const format = canvas.getByRole('button', { name: 'Format' });
    await expect(canvas.getByRole('heading', { level: 3, name: 'Format' })).toBeVisible();
    await expect(format).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(format);
    await expect(format).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('region', { name: 'Format' })).toHaveTextContent('Pool play on Saturday');
    await expect(args.onValueChange).toHaveBeenLastCalledWith(['format']);
  },
};

export const Keyboard: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Format' })).toHaveFocus();
    await userEvent.tab();
    await userEvent.keyboard(' ');
    await expect(args.onValueChange).toHaveBeenLastCalledWith(['scoring']);
    // A disabled section is passed over.
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Refunds' })).not.toHaveFocus();
  },
};

export const SeveralOpen: Story = {
  args: { defaultValue: ['format', 'scoring'], headingLevel: 2 },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('region')).toHaveLength(2);
    await expect(canvas.getByRole('heading', { level: 2, name: 'Scoring' })).toBeVisible();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  args: { defaultValue: ['scoring'] },
};
