import type { CellValue, Column } from "@mp-lb/cutaway-core";

type ParsedCell =
  | { ok: true; value: CellValue }
  | { ok: false; message: string };

/** Turns a form field into a cell value. An empty field means no value. */
export const parseCellInput = (column: Column, text: string): ParsedCell => {
  if (text.trim() === "") return { ok: true, value: null };

  switch (column.type) {
    case "text":
      return { ok: true, value: text };

    case "number": {
      const value = Number(text.trim());

      return Number.isFinite(value)
        ? { ok: true, value }
        : { ok: false, message: `"${column.name}" must be a number.` };
    }

    case "boolean":
      return { ok: true, value: text === "true" };
    case "link":
      return { ok: true, value: Number(text) };
  }
};
