import type { Meta, StoryObj } from '@storybook/react-native';
import { Button } from '../Button/Button';
import { Heading } from '../Heading/Heading';
import { IconButton } from '../IconButton/IconButton';
import { Link } from '../Link/Link';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { Popover } from './Popover';

const meta = {
  title: 'Overlays/Popover',
  component: Popover,
  args: {
    label: 'Match details',
    trigger: <Button variant="secondary">Details</Button>,
    children: (
      <Stack gap="xs">
        <Heading level={3}>Pool A, court 2</Heading>
        <Text color="muted">Saturday, 9:00. Sand Sharks against Block Party.</Text>
        <Link href="https://example.com/match" variant="standalone">
          View the match
        </Link>
      </Stack>
    ),
  },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const IconTrigger: Story = {
  args: { trigger: <IconButton icon="info" label="Match details" /> },
};
