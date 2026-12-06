# Visual database design

The database section has two views. The logic page reads and saves to the same database, so procedure calls show up here:

- **Design** (`/database/design`): tables on a canvas, linked by their link columns, with an editor for the selected table.
- **Query** (`/database/query`): pick a table to see and edit all its rows, or build saved queries that filter and join tables.

Deleting a row in the query view shows what else happened, such as rows deleted by a cascade.

The example database is a cake shop. See [Cake shop example](cake-shop.md).

## Model

The model is deliberately small and literal, like DDL without the syntax:

- **Tables** have a name and columns. Names are plain words, like `cake items`: letters and numbers with single spaces, starting with a letter. The same rule covers columns, saved queries, procedures and inputs (`isValidName`). The SQL view writes them in code style (`cake_items`).
- **Every table gets an automatic `id`**: a number starting at 1. Ids are never reused, even after a delete.
- **Columns** are `number`, `text`, `boolean` (shown as true/false) or a **link** to another table. A link is a foreign key: it holds the id of a row in that table.
- Each column can be **required** (no empty values) and **unique**.
- Each link says what happens **if the linked row is deleted**:
  - **Block**: the delete is refused while anything links to the row.
  - **Cascade**: rows that link to it are deleted too, and so on down the chain.
  - **Clear**: the link is emptied. Not allowed on a required column.

## Architecture

| Part         | Where                                  | What it does                                                                                                                                                                                                      |
| ------------ | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Schema       | `packages/core/src/database/schema/`   | Types, a zod schema and `parseSchema`, which also checks names and links.                                                                                                                                         |
| Data engine  | `packages/core/src/database/data/`     | `insertRow`, `updateRow`, `upsertRow` and `deleteRow`. Each returns either a new database or a reason it can't.                                                                                                   |
| Schema edits | `packages/core/src/database/edit/`     | Add, rename and remove tables and columns. Changing a column's type converts existing values where it can.                                                                                                        |
| Sample data  | `packages/core/src/database/sample/`   | `generateSampleData` makes plausible rows from column names, using a seeded random generator, so results repeat.                                                                                                  |
| Queries      | `packages/core/src/database/query/`    | `runQuery`, `checkQuery`, `queryToSql`, and edits that keep queries in step with renames.                                                                                                                         |
| Views        | `apps/frontend/src/features/database/` | Design view (canvas, table editor) and query view (rows panel, query editor). State lives in `useDatabaseEditor`, held by `AppLayout` (around every page, in `apps/frontend/src`), and is saved to local storage. |

### The key rule: data always obeys the schema

A database is an immutable `{ schema, data }`. Every change builds the next database, then checks all of it with `findDataProblems`. If anything is wrong, the change is refused with a plain message and nothing is applied. This covers schema edits too: you can't make a column required while some rows have it empty.

### Deletes explain themselves

`deleteRow` works in three steps:

1. Collect the row plus everything that cascades from it.
2. Check whether any row that would survive blocks the delete.
3. Clear the links that point at deleted rows.

Each effect records why it happened (`via`: the column and the row it linked to). The page turns these into sentences like "Also deleted orders row 2, because its "customer" linked to customers row 1", and highlights the tables involved. This is the teaching point from [STORY.md](../../STORY.md): what really happens when you delete a user.

## Queries

A query is JSON, like a block program. It starts from one table, joins others, and keeps the rows that pass every filter:

```json
{
  "from": "cakes",
  "joins": [
    {
      "table": "cake items",
      "via": { "table": "cake items", "column": "cake" }
    }
  ],
  "filters": [
    {
      "table": "cake items",
      "column": "id",
      "operator": "empty",
      "value": null
    }
  ]
}
```

- **Joins follow a link column**, in either direction: forward to the row a link points at (an order's customer), or back to the rows that link here (a customer's orders).
- **Every join is a left join.** Joining never hides a row; the joined columns are just empty where nothing matched. That's how the query above finds cakes nobody has ordered.
- **Filters** compare a column with a value: is, is not, more or less than, contains (ignoring case), is empty, is not empty. All filters must pass. As in SQL, a comparison never matches an empty cell.
- Each table appears once in a query, so a table can't be joined to itself yet.
- Results stop at 1,000 rows.

- **Inputs.** A filter can compare with a named input instead of a fixed value, written `{ "input": "flavour" }`. Its type comes from the column; ids and links take a number. The SQL shows it as `:flavour`, and the query view has a "Try with" box to fill inputs in.

Queries are saved by name, like prepared statements, and logic blocks run them by name. Renaming a table or column updates saved queries. Removing one leaves the query showing what's wrong. A small code button beside "Delete query" shows the query as SQL in a dialog. It's kept out of the way so beginners aren't put off by it.

The page keeps the basics simple, and leaves the deeper ideas to the table editor:

- The design diagram draws links as plain arrows. The delete rule is set in the table editor, not shown on the diagram.
- A link cell shows only the id it holds and the table it points into, never the other row's values. Seeing those takes a join, which is the point.
- Query results put each table's columns under one coloured band with the table's name, tinted all the way down, so a join reads as tables side by side.

## Not built yet

- AI-generated example data. The sample generator is rule-based for now.
- Logic blocks that delete rows.
- Sorting, and joining a table to itself.
- Indexes, and many-to-many helpers. A join table works today.
