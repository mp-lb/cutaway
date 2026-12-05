# Visual database design

The database page (`/database`) lets you design tables on a canvas, fill them with rows and see what happens at the edges, such as what else goes when you delete a row. It's kept separate from the logic page. The only shared parts are the app shell and small helpers.

## Model

The model is deliberately small and literal, like DDL without the syntax:

- **Tables** have a name and columns. Names are lowercase identifiers (`order_items`).
- **Every table gets an automatic `id`**: a number starting at 1. Ids are never reused, even after a delete.
- **Columns** are `number`, `text`, `boolean` (shown as true/false) or a **link** to another table. A link is a foreign key: it holds the id of a row in that table.
- Each column can be **required** (no empty values) and **unique**.
- Each link says what happens **if the linked row is deleted**:
  - **Block**: the delete is refused while anything links to the row.
  - **Cascade**: rows that link to it are deleted too, and so on down the chain.
  - **Clear**: the link is emptied. Not allowed on a required column.

## Architecture

| Part | Where | What it does |
| --- | --- | --- |
| Schema | `packages/core/src/database/schema/` | Types, a zod schema and `parseSchema`, which also checks names and links. |
| Data engine | `packages/core/src/database/data/` | `insertRow`, `updateRow` and `deleteRow`. Each returns either a new database or a reason it can't. |
| Schema edits | `packages/core/src/database/edit/` | Add, rename and remove tables and columns. Changing a column's type converts existing values where it can. |
| Sample data | `packages/core/src/database/sample/` | `generateSampleData` makes plausible rows from column names, using a seeded random generator, so results repeat. |
| Page | `apps/frontend/src/features/database/` | React Flow canvas, table editor, rows panel and change summary. State lives in `useDatabaseEditor` and is saved to local storage. |

### The key rule: data always obeys the schema

A database is an immutable `{ schema, data }`. Every change builds the next database, then checks all of it with `findDataProblems`. If anything is wrong, the change is refused with a plain message and nothing is applied. This covers schema edits too: you can't make a column required while some rows have it empty.

### Deletes explain themselves

`deleteRow` works in three steps:

1. Collect the row plus everything that cascades from it.
2. Check whether any row that would survive blocks the delete.
3. Clear the links that point at deleted rows.

Each effect records why it happened (`via`: the column and the row it linked to). The page turns these into sentences like "Also deleted orders row 2, because its "customer" linked to customers row 1", and highlights the tables involved. This is the teaching point from [STORY.md](../../STORY.md): what really happens when you delete a user.

## Not built yet

- AI-generated example data. The sample generator is rule-based for now.
- Queries, and logic blocks that read or write tables.
- Indexes, and many-to-many helpers. A join table works today.
