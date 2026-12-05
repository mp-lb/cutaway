/** A copy of a record with one key renamed, keeping its value. */
export const renameKey = <T>(
  record: Record<string, T>,
  from: string,
  to: string,
): Record<string, T> =>
  Object.fromEntries(
    Object.entries(record).map(([key, value]) => [
      key === from ? to : key,
      value,
    ]),
  );
