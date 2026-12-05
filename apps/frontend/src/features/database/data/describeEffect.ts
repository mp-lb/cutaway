import type { ChangeEffect } from "@mp-lb/cutaway-core";

/** One plain sentence saying what a change did to a row, and why. */
export const describeEffect = (effect: ChangeEffect): string => {
  const row = `${effect.table} row ${effect.id}`;

  switch (effect.kind) {
    case "inserted":
      return `Added ${row}.`;
    case "updated":
      return `Saved ${row}.`;
    case "deleted":
      return effect.via
        ? `Also deleted ${row}, because its "${effect.via.column}" linked to ${effect.via.target.table} row ${effect.via.target.id}.`
        : `Deleted ${row}.`;
    case "cleared":
      return `Emptied "${effect.column}" on ${row}, because it linked to ${effect.via.target.table} row ${effect.via.target.id}.`;
  }
};
