import { isValidName, nameRule } from "@mp-lb/cutaway-core";

/** Why a query name can't be used, or undefined if it can. */
export const checkQueryName = (
  name: string,
  taken: readonly string[],
): string | undefined => {
  if (!isValidName(name)) {
    return `"${name}" isn't a valid query name. ${nameRule}`;
  }

  if (taken.includes(name)) return `There's already a query called "${name}".`;

  return undefined;
};
