import { alertTones } from '@squilp/core';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Alert } from './Alert';

const meta = {
  title: 'Feedback/Alert',
  component: Alert,
  args: { title: 'Match moved', children: 'Hawks against Owls now plays on court 3 at 7 pm.' },
  argTypes: { tone: { control: 'select', options: alertTones } },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Danger: Story = {
  args: { tone: 'danger', title: 'Scores not sent', children: 'Check your connection and try again.', onDismiss: () => {} },
};
