import type { Meta, StoryObj } from '@storybook/react-native';
import { View } from 'react-native';
import { useColors } from '../../internal/color';
import { theme } from '../../internal/theme';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import { Grid } from './Grid';

// A story-only cell, so the grid's columns show.
function Cell({ index }: { index: number }) {
  const colors = useColors();
  return (
    <View
      style={{
        padding: theme.space.inset.sm,
        borderWidth: theme.border.width.thin,
        borderColor: colors.borderDefault,
        borderRadius: theme.radius.container,
        backgroundColor: colors.backgroundRaised,
      }}
    >
      <Text variant="label-md">Court {index + 1}</Text>
    </View>
  );
}

const cells = (count: number) => Array.from({ length: count }, (_, index) => <Cell key={index} index={index} />);

const meta = {
  title: 'Primitives/Grid',
  component: Grid,
  args: { children: cells(8) },
  argTypes: { gap: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] } },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <Stack gap="md">
      <Text variant="label-md">The layout grid: 4 columns on a phone</Text>
      <Grid>{cells(8)}</Grid>
      <Text variant="label-md">One, two or three columns by size class, gap sm</Text>
      <Grid columns={{ compact: 1, medium: 2, expanded: 3 }} gap="sm">
        {cells(3)}
      </Grid>
    </Stack>
  ),
};
