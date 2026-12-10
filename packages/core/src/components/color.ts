// The text color roles that Text and Icon offer: the color.text tokens that
// stand on a page or a surface. The on-* roles stay out of the public API,
// because the components that fill a background set them (decision record 0068).
export const textColors = ['default', 'muted', 'accent', 'danger', 'success', 'warning', 'info', 'live'] as const;
export type TextColor = (typeof textColors)[number];
