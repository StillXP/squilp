import type { Meta, StoryObj } from '@storybook/react-native';
import { SearchField } from './SearchField';

const meta = {
  title: 'Inputs/SearchField',
  component: SearchField,
  args: { label: 'Search teams', placeholder: 'Team or club' },
} satisfies Meta<typeof SearchField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const HiddenLabel: Story = {
  args: { hideLabel: true, placeholder: 'Search teams' },
};

export const WithText: Story = {
  args: { defaultValue: 'Spikers', description: 'Searches every division.' },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Spikers' },
};
