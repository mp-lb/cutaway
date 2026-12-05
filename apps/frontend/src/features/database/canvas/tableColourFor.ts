import type { Schema } from "@mp-lb/cutaway-core";
import { tableColour } from "./tableColour";

/** A table's colour, the same one it has on the canvas. */
export const tableColourFor = (schema: Schema, table: string): string =>
  tableColour(
    Math.max(
      0,
      schema.tables.findIndex(({ name }) => name === table),
    ),
  );
