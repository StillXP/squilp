import type { Meta, StoryObj } from '@storybook/react-native';
import { Button } from '../Button/Button';
import { ToastProvider, useToast } from './Toast';

function Demo() {
  const toast = useToast();
  return <Button onPress={() => toast.show({ message: 'Scores sent', tone: 'success' })}>Send scores</Button>;
}

const meta = {
  title: 'Feedback/Toast',
  component: ToastProvider,
  args: { children: null },
  render: () => (
    <ToastProvider>
      <Demo />
    </ToastProvider>
  ),
} satisfies Meta<typeof ToastProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
