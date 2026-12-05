import { isPeopleTable } from "./isPeopleTable";
import { pick } from "./pick";
import { sampleWords as words } from "./sampleWords";

export type SamplePerson = {
  first: string;
  last: string;
};

type TextContext = {
  table: string;
  column: string;
  index: number;
  /** One made-up person per row, so a row's name and email agree. */
  person: SamplePerson;
  random: () => number;
};

/** Plausible text for a column, guessed from its name and table. */
export const sampleText = ({
  table,
  column,
  index,
  person,
  random,
}: TextContext): string => {
  const has = (...parts: string[]) =>
    parts.some((part) => column.includes(part));

  const { first, last } = person;

  if (has("email")) return `${first.toLowerCase()}${index}@example.com`;
  if (has("first")) return first;
  if (has("last", "surname")) return last;
  if (has("name") && isPeopleTable(table)) return `${first} ${last}`;
  if (has("name") && table.includes("product"))
    return pick(words.products, random);
  if (has("name") && table.includes("categor"))
    return pick(words.categories, random);
  if (has("city")) return pick(words.cities, random);
  if (has("country")) return pick(words.countries, random);
  if (has("status")) return pick(words.statuses, random);
  if (has("colour", "color")) return pick(words.colours, random);
  if (has("title", "subject")) return pick(words.titles, random);
  if (has("description", "note", "bio", "comment", "body", "text"))
    return pick(words.sentences, random);
  if (has("phone")) return `555-01${String(index).padStart(2, "0")}`;
  if (has("name"))
    return `${table.replace(/s$/, "").replace(/_/g, " ")} ${index}`;

  return `${column.replace(/_/g, " ")} ${index}`;
};
