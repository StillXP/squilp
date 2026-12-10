// Joins class names, skipping anything that is not a non-empty string.
// Taken from Lock In, which the audit kept as an internal helper.
export function cx(...classes: unknown[]): string {
  return classes.filter((name): name is string => typeof name === 'string' && name.length > 0).join(' ');
}
