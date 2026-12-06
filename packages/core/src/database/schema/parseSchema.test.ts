import { describe, expect, it } from "vitest";
import { shopSchema } from "../testing/shopSchema";
import type { Column, Schema } from "./Schema";
import { parseSchema } from "./parseSchema";

const text = (name: string): Column => ({
  name,
  type: "text",
  required: false,
  unique: false,
});

const messages = (schema: unknown) => {
  const result = parseSchema(schema);

  return result.ok ? [] : result.problems.map(({ message }) => message);
};

const withTable = (name: string, columns: Column[]): Schema => ({
  tables: [...shopSchema.tables, { name, columns }],
});

describe("parseSchema", () => {
  it("accepts the shop example", () => {
    expect(parseSchema(shopSchema)).toEqual({ ok: true, schema: shopSchema });
  });

  it("accepts an empty schema and a table with no columns", () => {
    expect(parseSchema({ tables: [] }).ok).toBe(true);
    expect(parseSchema({ tables: [{ name: "notes", columns: [] }] }).ok).toBe(
      true,
    );
  });

  it("accepts a table that links to itself", () => {
    const schema = withTable("employees", [
      {
        name: "manager",
        type: "link",
        table: "employees",
        onDelete: "clear",
        required: false,
        unique: false,
      },
    ]);

    expect(parseSchema(schema).ok).toBe(true);
  });

  it.each([
    ["a mistyped key", { tables: [{ name: "a", colums: [] }] }],
    [
      "an unknown column type",
      { tables: [{ name: "a", columns: [{ ...text("x"), type: "date" }] }] },
    ],
    [
      "a link without a delete rule",
      {
        tables: [
          { name: "a", columns: [{ ...text("x"), type: "link", table: "a" }] },
        ],
      },
    ],
    [
      "an unknown delete rule",
      {
        tables: [
          {
            name: "a",
            columns: [
              { ...text("x"), type: "link", table: "a", onDelete: "ignore" },
            ],
          },
        ],
      },
    ],
  ])("rejects %s", (_label, schema) => {
    expect(parseSchema(schema).ok).toBe(false);
  });

  it("explains broken rules", () => {
    expect(
      messages({
        tables: [
          { name: "Customers!", columns: [] },
          {
            name: "dupes",
            columns: [text("a"), text("a"), text("id"), text("2nd")],
          },
          { name: "dupes", columns: [] },
          {
            name: "links",
            columns: [
              {
                name: "ghost",
                type: "link",
                table: "missing",
                onDelete: "block",
                required: false,
                unique: false,
              },
              {
                name: "owner",
                type: "link",
                table: "dupes",
                onDelete: "clear",
                required: true,
                unique: false,
              },
            ],
          },
        ],
      }),
    ).toEqual([
      expect.stringContaining('"Customers!" isn\'t a valid table name'),
      'There\'s already a column called "a".',
      'Every table already has an "id" column.',
      expect.stringContaining('"2nd" isn\'t a valid column name'),
      'There\'s already a table called "dupes".',
      'This links to "missing", but there\'s no table with that name.',
      expect.stringContaining("A required link can't be cleared"),
    ]);
  });
});
