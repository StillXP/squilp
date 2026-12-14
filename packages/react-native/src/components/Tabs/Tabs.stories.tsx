import type { Meta, StoryObj } from '@storybook/react-native';
import { Text } from '../Text/Text';
import { Tabs } from './Tabs';

const meta = {
  title: 'Navigation/Tabs',
  component: Tabs,
  args: {
    label: 'Days',
    items: [
      { value: 'fri', label: 'Friday', content: <Text>Check-in from 6:00.</Text> },
      { value: 'sat', label: 'Saturday', content: <Text>Pool play on courts 1 to 6.</Text> },
      { value: 'sun', label: 'Sunday', content: <Text>Playoffs from 9:00.</Text> },
    ],
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Fitted: Story = { args: { fitted: true } };
