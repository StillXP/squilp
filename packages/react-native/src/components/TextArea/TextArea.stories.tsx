import type { Meta, StoryObj } from '@storybook/react-native';
import { TextArea } from './TextArea';

const meta = {
  title: 'Inputs/Text area',
  component: TextArea,
  args: { label: 'Match notes' },
} satisfies Meta<typeof TextArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Count: Story = {
  args: { label: 'Message to the team', description: 'Sent as a text.', maxLength: 160, defaultValue: 'Warm up at 9 on court 2. Bring the blue jerseys.' },
};

export const WithError: Story = {
  args: { required: true, error: 'Write a note for the scorekeeper.' },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Court 2 lights are out.' },
};
