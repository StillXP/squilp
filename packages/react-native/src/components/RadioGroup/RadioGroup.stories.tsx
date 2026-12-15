import { radioGroupDirections } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { RadioGroup } from './RadioGroup';

const divisions = [
  { value: 'open', label: 'Open', description: 'Any level.' },
  { value: 'aa', label: 'AA' },
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B', disabled: true },
];

const meta = {
  title: 'Inputs/RadioGroup',
  component: RadioGroup,
  args: { label: 'Division', options: divisions, defaultValue: 'open' },
  argTypes: { direction: { control: 'select', options: radioGroupDirections } },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Horizontal: Story = {
  args: { label: 'Serves first', direction: 'horizontal', options: [{ value: 'home', label: 'Home' }, { value: 'away', label: 'Away' }], defaultValue: 'home' },
};

export const WithError: Story = {
  args: { required: true, defaultValue: '', description: 'As on the entry form.', error: 'Choose a division.' },
};

export const Disabled: Story = {
  args: { disabled: true },
};
