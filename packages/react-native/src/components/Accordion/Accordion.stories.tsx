import type { Meta, StoryObj } from '@storybook/react-native';
import { Text } from '../Text/Text';
import { Accordion } from './Accordion';

const meta = {
  title: 'Data display/Accordion',
  component: Accordion,
  args: {
    items: [
      { value: 'format', title: 'Format', content: <Text>Pool play on Saturday, then single elimination on Sunday.</Text> },
      { value: 'scoring', title: 'Scoring', content: <Text>Best of three sets to 25, the third to 15. Win by two.</Text> },
    ],
  },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
