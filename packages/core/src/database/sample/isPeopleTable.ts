const peopleWords = [
  "user",
  "customer",
  "person",
  "people",
  "student",
  "author",
  "employee",
  "member",
  "teacher",
  "player",
  "owner",
  "contact",
  "friend",
];

/** Whether a table probably holds people, so "name" means a person's name. */
export const isPeopleTable = (table: string): boolean =>
  peopleWords.some((word) => table.includes(word));
