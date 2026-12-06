/** The first of "base", "base 2", "base 3"… that isn't taken. */
export const nextName = (base: string, taken: string[]): string => {
  if (!taken.includes(base)) return base;

  let suffix = 2;

  while (taken.includes(`${base} ${suffix}`)) suffix += 1;

  return `${base} ${suffix}`;
};
