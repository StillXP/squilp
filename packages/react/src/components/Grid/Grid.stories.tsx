import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Text } from '../Text/Text';
import { variantsSnapshot } from '../snapshot';
import { Grid } from './Grid';
import styles from './Grid.stories.module.css';

const cells = (count: number) =>
  Array.from({ length: count }, (_, index) => (
    <div key={index} className={styles.cell}>
      <Text variant="label-md">Court {index + 1}</Text>
    </div>
  ));

const meta = {
  title: 'Primitives/Grid',
  component: Grid,
  args: { children: cells(12) },
  argTypes: { gap: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] } },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  parameters: variantsSnapshot,
  render: () => (
    <div className={styles.stories}>
      <Text variant="label-md">The layout grid, sized by the grid's own width</Text>
      <div className={styles.narrow}>
        <Grid>{cells(4)}</Grid>
      </div>
      <Grid>{cells(12)}</Grid>
      <Text variant="label-md">One, two or three columns by size class, gap sm</Text>
      <Grid columns={{ compact: 1, medium: 2, expanded: 3 }} gap="sm">
        {cells(6)}
      </Grid>
    </div>
  ),
};

export const ByOwnWidth: Story = {
  render: () => (
    <div className={styles.narrow}>
      <Grid columns={{ compact: 1, medium: 2, expanded: 3 }}>{cells(3)}</Grid>
    </div>
  ),
  play: async ({ canvas }) => {
    // A narrow grid is compact whatever the window's width: one column, so
    // each cell sits below the last.
    const [first, second] = canvas.getAllByText(/Court/).map((element) => element.getBoundingClientRect());
    await expect(second.top).toBeGreaterThan(first.top);
    await expect(second.left).toBe(first.left);
  },
};
