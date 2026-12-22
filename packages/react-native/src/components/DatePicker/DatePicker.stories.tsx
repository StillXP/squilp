import { selectSizes } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { DatePicker } from './DatePicker';

const meta = {
  title: 'Inputs/Date picker',
  component: DatePicker,
  args: { label: 'Match day' },
  argTypes: { size: { control: 'select', options: selectSizes } },
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Filled: Story = {
  args: { defaultValue: '2026-09-13' },
};

export const Birthday: Story = {
  args: { label: 'Your birthday', autoComplete: 'bday', max: '2026-12-31', required: true },
};

export const Limits: Story = {
  args: { label: 'League match', description: 'During the September league', min: '2026-09-10', max: '2026-09-20' },
};

export const WithError: Story = {
  args: { required: true, error: 'Enter the day of the match.' },
};

export const DayBeforeMonth: Story = {
  args: { locale: 'en-GB', defaultValue: '2026-09-13' },
};

export const Disabled: Story = {
  args: { defaultValue: '2026-09-13', disabled: true },
};
