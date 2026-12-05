import { describe, expect, it } from "vitest";
import { findDataProblems } from "../data/findDataProblems";
import { tableRows } from "../data/tableRows";
import { shopSchema } from "../examples/shopSchema";
import type { Schema } from "../schema/Schema";
import { generateSampleData } from "./generateSampleData";

describe("generateSampleData", () => {
  it("fills every table of the shop with rows that obey the schema", () => {
    const database = generateSampleData(shopSchema);

    expect(findDataProblems(database)).toEqual([]);

    for (const table of shopSchema.tables) {
      expect(
        tableRows(database.data, table.name).length,
        table.name,
      ).toBeGreaterThan(0);
    }
  });

  it("gives the same data for the same seed, and different data for another", () => {
    expect(generateSampleData(shopSchema, { seed: 7 })).toEqual(
      generateSampleData(shopSchema, { seed: 7 }),
    );

    expect(generateSampleData(shopSchema, { seed: 7 })).not.toEqual(
      generateSampleData(shopSchema, { seed: 8 }),
    );
  });

  it("makes plausible values from column names, consistent within a row", () => {
    for (const customer of tableRows(
      generateSampleData(shopSchema).data,
      "customers",
    )) {
      const [first = ""] = String(customer.name).split(" ");

      expect(customer.email).toBe(
        `${first.toLowerCase()}${customer.id}@example.com`,
      );
    }
  });

  it("respects the requested number of rows", () => {
    const database = generateSampleData(shopSchema, { rowsPerTable: 3 });

    expect(tableRows(database.data, "orders")).toHaveLength(3);
  });

  it("leaves out rows that can't fit, instead of breaking rules", () => {
    const schema: Schema = {
      tables: [
        {
          name: "flags",
          columns: [
            { name: "on", type: "boolean", required: true, unique: true },
          ],
        },
      ],
    };

    const database = generateSampleData(schema, { rowsPerTable: 5 });

    expect(tableRows(database.data, "flags").length).toBeLessThanOrEqual(2);
    expect(findDataProblems(database)).toEqual([]);
  });

  it("handles tables that link to each other in a cycle", () => {
    const schema: Schema = {
      tables: [
        {
          name: "people",
          columns: [
            {
              name: "best_friend",
              type: "link",
              table: "people",
              onDelete: "clear",
              required: false,
              unique: false,
            },
          ],
        },
        {
          name: "teams",
          columns: [
            {
              name: "captain",
              type: "link",
              table: "players",
              onDelete: "clear",
              required: false,
              unique: false,
            },
          ],
        },
        {
          name: "players",
          columns: [
            {
              name: "team",
              type: "link",
              table: "teams",
              onDelete: "cascade",
              required: true,
              unique: false,
            },
          ],
        },
      ],
    };

    const database = generateSampleData(schema);

    expect(findDataProblems(database)).toEqual([]);
    expect(tableRows(database.data, "players").length).toBeGreaterThan(0);
  });
});
