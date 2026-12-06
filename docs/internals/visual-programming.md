# Visual programming

People build business logic by dragging blocks, Scratch-style. Blocks compile to a JSON program (see [the program DSL](dsl.md)), and only that JSON runs. The blocks define **procedures**: named functions that a client calls. For now the client is the "Try it" form beside the editor. Later the chatbot will call procedures as tools.

## Programming model

- **Event driven, no game loop.** Each procedure is a hat block, "when `name` is called with inputs `price: number, note: text`". A call runs the blocks inside it once and returns a value. This is closer to a web API, tRPC or an MCP tool than to Scratch's "when flag clicked, forever" loop.
- **Variables are local to each call.** Every call starts with no variables set. Data that lasts between calls lives in the [database](database.md).
- **Database blocks.** "Run query" runs a saved query and gives rows; it grows a slot for each query input. "Column of row" reads one column. "Save to" adds or changes a row (give an `id` to change one), and grows a slot per column. The Database section of the palette has a ready-made block for each saved query and table.
- **Refusing.** "Refuse with" stops the call with a message for the caller, like "Sorry, only 3 slices are left". The Try it panel shows it in amber, apart from errors.
- **All or nothing.** Each call is a transaction: if it errors or refuses, nothing it saved is kept. A successful call's changes show in the Try it panel and in the database views.
- **Typed inputs.** Every input declares a type: `number`, `text`, `boolean` or `list`. Callers' values are checked against it and never converted. The "Try it" form converts each field by its type and explains values that don't fit.
- **Strict, friendly types.** Values are numbers, text, true/false, lists or nothing. Adding text to a number is an error that points you to the "join" block. Conditions must be true or false.
- **Lists count from 1**, as in Scratch.
- **Loose blocks don't run.** Blocks outside a procedure are greyed out and ignored.

## How it fits together

| Piece                         | Where                                 | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ----------------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Block definitions and toolbox | `packages/core/src/language/blocks`   | Plain Blockly JSON. Built-in Blockly blocks cover operators, variables and loops. Cutaway adds procedure, input, return, refuse, log, empty, column and two list blocks. "Run query" and "save to" change shape, so they're defined in code in the editor (`defineDatabaseBlocks.ts`).                                                                                                                                                                                                                                                                                      |
| DSL                           | `packages/core/src/language/dsl`      | The JSON program format: types, zod schema and semantic checks.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Compiler                      | `packages/core/src/language/compile`  | Turns Blockly's workspace JSON into DSL. Reports problems (empty slots, untyped inputs, unknown inputs, bad names) against the block involved.                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Interpreter                   | `packages/core/src/language/run`      | Runs DSL. It never uses `eval` or generated JavaScript.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Examples                      | `packages/core/src/language/examples` | The default workspace and the example programs the tests run.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Editor                        | `apps/frontend/src/features/editor`   | Hosts Blockly (Zelos renderer), keeps the workspace in `localStorage` and shows problems as warning icons on blocks. The database blocks' dropdowns read the current saved queries and tables from `currentCatalog`. The block palette (`palette/`) is an accordion: one section open at a time, with big coloured headers. It's a Blockly flyout with a fixed minimum width (`PaletteFlyout`), rebuilt when a section opens, a variable changes or the catalog changes. Canvas scrollbars are hidden with CSS but stay on, because Blockly turns off panning without them. |
| Try it panel                  | `apps/frontend/src/features/runner`   | Picks a procedure, builds a typed input form, runs it against the shared database, and shows the result, saved rows, the log, any error or refusal, and the program as JSON.                                                                                                                                                                                                                                                                                                                                                                                                |

The compiler and interpreter don't depend on Blockly or the browser, so the backend can run the same programs later (for chatbot tool calls).

## Safety limits

Programs run on the page's main thread, so every way of running away is capped (`RunLimits`):

- **Steps:** 200,000. Each block, each loop pass and each list item copied counts as a step. This catches infinite loops.
- **Time:** 2 seconds, as a backstop.
- **Text length:** 100,000 characters. This catches text that doubles in size.
- **List length:** 10,000 items.
- **Log:** 500 lines.

A list added to a list is copied, so a list can never contain itself. Copying costs steps, so nesting a list exponentially hits the step limit too. "For each" loops over a snapshot, so adding to the list inside the loop can't make it run forever. Any unexpected engine error is caught and reported, never thrown into the page.

If we ever need longer-running programs, the next step is running the interpreter in a Web Worker that can be terminated.

## Not built yet

- Helper functions ("My blocks") and procedures calling other procedures
- Step-by-step execution with block highlighting
