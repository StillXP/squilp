import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { Button } from '../Button/Button';
import { Text } from '../Text/Text';
import { Dialog } from './Dialog';

function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Edit match</Button>
      <Dialog
        title="Edit match"
        description="Change the court or the start time."
        open={open}
        onOpenChange={setOpen}
        actions={
          <>
            <Button variant="secondary" onPress={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onPress={() => setOpen(false)}>Save</Button>
          </>
        }
      >
        <Text>Court 2 at 10:30.</Text>
      </Dialog>
    </>
  );
}

const meta = {
  title: 'Overlays/Dialog',
  component: Dialog,
  args: { title: 'Edit match', open: false, onOpenChange: () => {} },
  render: () => <Demo />,
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
