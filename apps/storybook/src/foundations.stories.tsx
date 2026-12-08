import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import styles from './foundations.module.css';

// A smoke story that proves the harness: tokens, fonts, color modes, axe and
// Chromatic. It is the only snapshotted story until components arrive (0060).
function Foundations() {
  return (
    <main className={styles.page}>
      <h1 className={styles.heading}>Squilp foundations</h1>
      <div className={styles.surface}>
        <p className={styles.body}>Body text on a raised surface.</p>
        <p className={`${styles.body} ${styles.muted}`}>Muted text for secondary details.</p>
        <code className={styles.code}>color.background.accent</code>
      </div>
      <ul className={styles.row} aria-label="Color roles">
        <li className={`${styles.chip} ${styles.accent}`}>Accent</li>
        <li className={`${styles.chip} ${styles.success}`}>Success</li>
        <li className={`${styles.chip} ${styles.warning}`}>Warning</li>
        <li className={`${styles.chip} ${styles.danger}`}>Danger</li>
        <li className={`${styles.chip} ${styles.info}`}>Info</li>
      </ul>
    </main>
  );
}

const meta = {
  title: 'Foundations/Smoke',
  component: Foundations,
} satisfies Meta<typeof Foundations>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Variants: Story = {
  parameters: {
    // Light and dark only, on this story alone (0019).
    chromatic: {
      disableSnapshot: false,
      modes: {
        light: { colorMode: 'light' },
        dark: { colorMode: 'dark' },
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(5);
  },
};

export const HighContrast: Story = {
  globals: { colorMode: 'high-contrast' },
};

export const Dark: Story = {
  globals: { colorMode: 'dark' },
};
