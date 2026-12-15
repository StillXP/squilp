import type { EmptyStateProps as SharedEmptyStateProps } from '@squilp/core';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { theme } from '../../internal/theme.js';
import { Heading } from '../Heading/Heading.js';
import { Icon } from '../Icon/Icon.js';
import { Text } from '../Text/Text.js';

export type EmptyStateProps = SharedEmptyStateProps<ReactNode>;

// What a screen or a region shows when it has nothing to show yet (0114): a
// muted icon, a heading, a sentence and one way forward, centered.
export function EmptyState({ title, description, icon, action, headingLevel = 2 }: EmptyStateProps) {
  return (
    <View style={{ alignItems: 'center', alignSelf: 'center', gap: theme.space.stack.md, maxWidth: theme.size.overlay.md, padding: theme.space.inset.lg }}>
      {icon && <Icon name={icon} size="xl" color="muted" />}
      <View style={{ alignItems: 'center', gap: theme.space.stack.xs }}>
        <Heading level={headingLevel} size="sm">
          {title}
        </Heading>
        {description && <Text color="muted">{description}</Text>}
      </View>
      {action}
    </View>
  );
}
