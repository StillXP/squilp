import type { Meta, StoryObj } from '@storybook/react-native';
import { Checkbox } from './Checkbox';

const meta = {
  title: 'Inputs/Checkbox',
  component: Checkbox,
  args: { label: 'Email me the schedule' },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Checked: Story = {
  args: { defaultChecked: true, description: 'Sent the evening before each match day.' },
};

export const Indeterminate: Story = {
  args: { label: 'Both days', indeterminate: true },
};

export const WithError: Story = {
  args: { label: 'I agree to the tournament rules', required: true, error: 'Agree to the rules to enter.' },
};

export const Disabled: Story = {
  args: { disabled: true, defaultChecked: true },
};
