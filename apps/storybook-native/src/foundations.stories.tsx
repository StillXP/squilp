import type { Meta, StoryObj } from '@storybook/react-native';
import { Text, View, useColorScheme } from 'react-native';
import { textStyle, theme, type ColorMode } from './theme';

// A smoke story that proves the native harness: tokens, color modes and the
// on-device UI. It mirrors Foundations/Smoke on the web (0060, 0061).
function Foundations({ colorMode }: { colorMode?: ColorMode }) {
  const scheme = useColorScheme();
  const color = theme.color[colorMode ?? (scheme === 'dark' ? 'dark' : 'light')];
  const roles = [
    { label: 'Accent', background: color.backgroundAccent, text: color.textOnAccent },
    { label: 'Success', background: color.backgroundSuccess, text: color.textOnSuccess },
    { label: 'Warning', background: color.backgroundWarning, text: color.textOnWarning },
    { label: 'Danger', background: color.backgroundDanger, text: color.textOnDanger },
    { label: 'Info', background: color.backgroundInfo, text: color.textOnInfo },
  ];

  return (
    <View style={{ gap: theme.space.stack.lg }}>
      <Text role="heading" style={[textStyle(theme.text.heading.lg), { color: color.textDefault }]}>
        Squilp foundations
      </Text>
      <View
        style={{
          backgroundColor: color.backgroundRaised,
          borderColor: color.borderDefault,
          borderWidth: theme.border.width.thin,
          borderRadius: theme.radius.container,
          padding: theme.space.inset.md,
          gap: theme.space.stack.sm,
        }}
      >
        <Text style={[textStyle(theme.text.body.md), { color: color.textDefault }]}>Body text on a raised surface.</Text>
        <Text style={[textStyle(theme.text.body.md), { color: color.textMuted }]}>Muted text for secondary details.</Text>
      </View>
      <View role="list" aria-label="Color roles" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.inline.sm }}>
        {roles.map((role) => (
          <View
            key={role.label}
            role="listitem"
            style={{
              backgroundColor: role.background,
              borderRadius: theme.radius.pill,
              paddingHorizontal: theme.space.inline.md,
              paddingVertical: theme.space.stack.xs,
            }}
          >
            <Text style={[textStyle(theme.text.body.md), { color: role.text }]}>{role.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const meta = {
  title: 'Foundations/Smoke',
  component: Foundations,
} satisfies Meta<typeof Foundations>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Variants: Story = {};

export const HighContrast: Story = {
  args: { colorMode: 'high-contrast' },
  parameters: { colorMode: 'high-contrast' },
};

export const Dark: Story = {
  args: { colorMode: 'dark' },
  parameters: { colorMode: 'dark' },
};
