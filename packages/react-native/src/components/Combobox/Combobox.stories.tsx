import { selectSizes } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Combobox } from './Combobox';

const teams = ['Beach Bums', 'Block Party', 'Dig Deep', 'Free Ballers', 'Kill Shots', 'Net Gains', 'Set Point', 'Side Out', 'Spike Lee', 'Top Spin'].map((label) => ({
  value: label.toLowerCase().replace(/ /g, '-'),
  label,
}));

const meta = {
  title: 'Inputs/Combobox',
  component: Combobox,
  args: { label: 'Team', options: teams },
  argTypes: { size: { control: 'select', options: selectSizes } },
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Chosen: Story = {
  args: { defaultValue: 'dig-deep', description: 'As on the entry form.' },
};

export const WithError: Story = {
  args: { required: true, error: 'Choose your team.' },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'side-out' },
};
