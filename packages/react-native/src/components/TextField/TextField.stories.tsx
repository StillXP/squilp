import { textFieldSizes, textFieldTypes } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { TextField } from './TextField';

const meta = {
  title: 'Inputs/Text field',
  component: TextField,
  args: { label: 'Team name' },
  argTypes: {
    type: { control: 'select', options: textFieldTypes },
    size: { control: 'select', options: textFieldSizes },
  },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Description: Story = {
  args: { label: 'Phone', type: 'tel', autoComplete: 'tel', description: 'We text you when your match is called.' },
};

export const WithError: Story = {
  args: { label: 'Email', type: 'email', defaultValue: 'lopez@', required: true, error: 'Enter an email address like name@example.com.' },
};

export const Password: Story = {
  args: { label: 'Password', type: 'password', autoComplete: 'current-password', defaultValue: 'spike2026' },
};

export const PrefixAndSuffix: Story = {
  args: { label: 'Entry fee', type: 'number', prefix: '$', suffix: 'per team' },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Lopez/Reyes' },
};
