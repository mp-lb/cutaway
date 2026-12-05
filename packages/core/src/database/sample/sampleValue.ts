import type { CellValue, Data } from "../data/Data";
import { tableRows } from "../data/tableRows";
import type { Column } from "../schema/Schema";
import { pick } from "./pick";
import { sampleNumber } from "./sampleNumber";
import { sampleText, type SamplePerson } from "./sampleText";

type ValueContext = {
  table: string;
  column: Column;
  index: number;
  person: SamplePerson;
  data: Data;
  random: () => number;
};

/** A sample value for one cell. Links pick an existing row of the linked table. */
export const sampleValue = ({
  table,
  column,
  index,
  person,
  data,
  random,
}: ValueContext): CellValue => {
  const name = column.name;

  switch (column.type) {
    case "text":
      return sampleText({ table, column: name, index, person, random });
    case "number":
      return sampleNumber({ column: name, random });
    case "boolean":
      return (
        random() <
        (name.includes("active") || name.includes("stock") ? 0.8 : 0.5)
      );

    case "link": {
      const ids = tableRows(data, column.table).map(({ id }) => id);

      return ids.length > 0 ? pick(ids, random) : null;
    }
  }
};
