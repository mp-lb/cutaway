/** A random whole number between two bounds, including both. */
export const randomInteger = (
  from: number,
  to: number,
  random: () => number,
): number => {
  const low = Math.ceil(Math.min(from, to));
  const high = Math.floor(Math.max(from, to));
  return low + Math.floor(random() * (high - low + 1));
};
