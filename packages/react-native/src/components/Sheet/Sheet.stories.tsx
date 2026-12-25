import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { Button } from '../Button/Button';
import { SideNavigation } from '../SideNavigation/SideNavigation';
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

function Places() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Places</Button>
      <Sheet title="Summer Sand Classic" description="East End Volleyball" side="start" open={open} onOpenChange={setOpen}>
        <SideNavigation
          label="Tournament"
          value="home"
          items={[
            { key: 'home', label: 'Tournament Home', icon: 'favorite', onPress: () => setOpen(false) },
            { key: 'events', label: 'Events', icon: 'date', items: [{ key: 'mens-open', label: 'Men’s Open', onPress: () => setOpen(false) }] },
            { key: 'teams', label: 'Teams', icon: 'team', onPress: () => setOpen(false) },
          ]}
        />
      </Sheet>
    </>
  );
}

export const Start: Story = { render: () => <Places /> };
