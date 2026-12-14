import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { Button } from '../Button/Button';
import { Text } from '../Text/Text';
import { Sheet } from './Sheet';

function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Match details</Button>
      <Sheet title="Match details" description="Quarterfinal - W1, Court 2." open={open} onOpenChange={setOpen} actions={<Button onPress={() => setOpen(false)}>Done</Button>}>
        <Text>Winner advances to Semifinal - W5. Loser finishes 5th.</Text>
      </Sheet>
    </>
  );
}

const meta = {
  title: 'Overlays/Sheet',
  component: Sheet,
  args: { title: 'Match details', open: false, onOpenChange: () => {} },
  render: () => <Demo />,
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
