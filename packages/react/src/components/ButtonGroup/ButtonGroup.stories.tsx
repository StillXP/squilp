import { buttonGroupAligns } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { Stack } from '../Stack/Stack';
import { variantsSnapshot } from '../snapshot';
import { ButtonGroup } from './ButtonGroup';

const meta = {
  title: 'Actions/Button group',
  component: ButtonGroup,
  args: {
    children: (
      <>
        <Button variant="secondary">Cancel</Button>
        <Button>Save score</Button>
      </>
    ),
  },
  argTypes: { align: { control: 'inline-radio', options: buttonGroupAligns } },
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const group = canvas.getByRole('group');
    await expect(group).not.toHaveAccessibleName();
    // Tab order follows reading order: the primary action comes last.
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Save score' })).toHaveFocus();
  },
};

export const Labelled: Story = {
  args: {
    label: 'Team actions',
    children: (
      <>
        <IconButton icon="edit" label="Edit team" />
        <IconButton icon="share" label="Share team" />
        <IconButton icon="remove" label="Delete team" variant="danger" />
      </>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'Team actions' })).toBeVisible();
  },
};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <Stack gap="lg">
      {buttonGroupAligns.map((align) => (
        <ButtonGroup key={align} align={align}>
          <Button variant="secondary">Cancel</Button>
          <Button>Save score</Button>
        </ButtonGroup>
      ))}
      <ButtonGroup label="Team actions">
        <Button variant="tertiary" iconStart="add">
          Add player
        </Button>
        <IconButton icon="edit" label="Edit team" />
        <IconButton icon="more" label="More team actions" />
      </ButtonGroup>
    </Stack>
  ),
};
