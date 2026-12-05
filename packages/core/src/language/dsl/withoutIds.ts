/**
 * A copy of a DSL value with every `id` removed. Ids only link nodes back to
 * blocks, so this is the program as a person would write it.
 */
export const withoutIds = <T>(value: T): T =>
  JSON.parse(
    JSON.stringify(value, (key, item: unknown) =>
      key === "id" ? undefined : item,
    ),
  ) as T;
