import type { DeleteRule } from "@mp-lb/cutaway-core";

/** How each delete rule is named and drawn. */
export const deleteRuleStyles: Record<
  DeleteRule,
  { label: string; description: string; colour: string; dashed: boolean }
> = {
  block: {
    label: "blocks delete",
    description: "The linked row can't be deleted while this row points at it.",
    colour: "#e6a23c",
    dashed: false,
  },
  cascade: {
    label: "deletes too",
    description: "Deleting the linked row deletes this row as well.",
    colour: "#e5484d",
    dashed: false,
  },
  clear: {
    label: "clears link",
    description:
      "Deleting the linked row leaves this row, with the link emptied.",
    colour: "#8b8d98",
    dashed: true,
  },
};
