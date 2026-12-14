import { selectSizes } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Select } from './Select';

const courts = [
  { value: 'c1', label: 'Court 1' },
  { value: 'c2', label: 'Court 2' },
  { value: 'c3', label: 'Court 3', disabled: true },
  { value: 'c4', label: 'Court 4' },
];

const meta = {
  title: 'Inputs/Select',
  component: Select,
  args: { label: 'Court', options: courts, placeholder: 'Choose a court' },
  argTypes: { size: { control: 'select', options: selectSizes } },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Chosen: Story = {
  args: { defaultValue: 'c2', description: 'Where the match is played.' },
};

export const WithError: Story = {
  args: { required: true, error: 'Choose a court for the match.' },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'c1' },
};
