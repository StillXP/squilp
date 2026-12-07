import { iconData, iconViewBox } from './icons.generated.js';

// The semantic icon map (decision records 0017 and 0052): one name per meaning,
// each with the path data of its Material Symbols icon, outlined and filled.
// The Icon components draw a path on the view box; filled is for selected states.
export const icons = iconData;
export { iconViewBox };
export type IconName = keyof typeof iconData;
export const iconNames = Object.keys(iconData) as IconName[];
