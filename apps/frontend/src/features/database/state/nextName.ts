/** The first of base, base_2, base_3… that isn't taken. */
export const nextName = (base: string, taken: string[]): string => {
  if (!taken.includes(base)) return base;

  let suffix = 2;

  while (taken.includes(`${base}_${suffix}`)) suffix += 1;

  return `${base}_${suffix}`;
};
