import type { Database } from "../data/Data";
import { emptyData } from "../data/emptyData";
import { insertRow } from "../data/insertRow";
import type { Schema, Table } from "../schema/Schema";
import { createRandom } from "./createRandom";
import { orderTablesForInsert } from "./orderTablesForInsert";
import { pick } from "./pick";
import { sampleWords } from "./sampleWords";
import { sampleValue } from "./sampleValue";

export type SampleOptions = {
  rowsPerTable?: number;
  seed?: number;
};

const maxAttempts = 5;

const insertSampleRow = (
  database: Database,
  table: Table,
  index: number,
  random: () => number,
) => {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const person = {
      first: pick(sampleWords.firstNames, random),
      last: pick(sampleWords.lastNames, random),
    };

    const values = Object.fromEntries(
      table.columns.map((column) => [
        column.name,
        sampleValue({
          table: table.name,
          column,
          index: index + attempt * 100,
          person,
          data: database.data,
          random,
        }),
      ]),
    );

    const result = insertRow(database, table.name, values);

    if (result.ok) return result.database;
  }

  return database;
};

/**
 * Fills every table with plausible rows. Rows go in through the normal insert
 * checks, so the result always obeys the schema; a row that can't be made to
 * fit (say, a third row in a unique true/false column) is left out.
 */
export const generateSampleData = (
  schema: Schema,
  options: SampleOptions = {},
): Database => {
  const { rowsPerTable = 6, seed = 1 } = options;
  const random = createRandom(seed);
  let database: Database = { schema, data: emptyData(schema) };

  for (const table of orderTablesForInsert(schema)) {
    for (let index = 1; index <= rowsPerTable; index += 1) {
      database = insertSampleRow(database, table, index, random);
    }
  }

  return database;
};
