import type * as core from '@squilp/core';
import type { ReactNode } from 'react';

// @squilp/core's item types take the platform's node type. Here it defaults to
// React's, so code writes ListItem and DataTableColumn<Row> (0139).
export type AccordionItem<Node = ReactNode> = core.AccordionItem<Node>;
export type DataTableColumn<Row, Node = ReactNode> = core.DataTableColumn<Row, Node>;
export type ListItem<Node = ReactNode> = core.ListItem<Node>;
export type TabItem<Node = ReactNode> = core.TabItem<Node>;
