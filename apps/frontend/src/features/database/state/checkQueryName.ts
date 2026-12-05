import { isValidIdentifier } from "@mp-lb/cutaway-core";

/** Why a query name can't be used, or undefined if it can. */
export const checkQueryName = (
  name: string,
  taken: readonly string[],
): string | undefined => {
  if (!isValidIdentifier(name)) {
    return `"${name}" isn't a valid query name. Use lowercase letters, numbers and underscores, starting with a letter.`;
  }

  if (taken.includes(name)) return `There's already a query called "${name}".`;

  return undefined;
};
