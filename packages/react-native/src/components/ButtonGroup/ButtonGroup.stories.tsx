import { buttonGroupAligns } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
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
  argTypes: { align: { control: 'select', options: buttonGroupAligns } },
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const End: Story = {
  args: { align: 'end' },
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
};
