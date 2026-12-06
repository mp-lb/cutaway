# The program DSL

A Cutaway program is a JSON document. The block editor is one way to write it: blocks compile to this JSON, and the interpreter only ever runs the JSON. Anything else that produces valid JSON, such as tests, AI or a future text editor, can produce programs too.

The schema lives in `packages/core/src/language/dsl/programSchema.ts`. `parseProgram(json)` validates untrusted JSON. It checks the shape first, then the rules the shape can't express: valid and unique names, and that every input a procedure reads is one it declares.

## Shape

```json
{
  "procedures": [
    {
      "name": "add",
      "inputs": [
        { "name": "a", "type": "number" },
        { "name": "b", "type": "number" }
      ],
      "body": [
        {
          "kind": "return",
          "value": {
            "kind": "binary",
            "operator": "add",
            "left": { "kind": "input", "name": "a" },
            "right": { "kind": "input", "name": "b" }
          }
        }
      ]
    }
  ]
}
```

- **Procedures** have a name, typed inputs (`number`, `text`, `boolean` or `list`) and a body of statements.
- **Statements** (`kind`): `set`, `change`, `if` (branches plus `otherwise`), `repeat`, `repeat_while` (mode `while` or `until`), `for_each`, `add_to_list`, `log`, `return`, `save` and `refuse`.
- **Expressions** (`kind`): `literal`, `variable`, `input`, `binary` (maths, comparison, `and`/`or`), `not`, `join`, `length`, `round`, `random`, `empty_list`, `list_item`, `run_query`, `column` and `save`.
- **Values** are finite numbers, text, true/false, `null`, lists of values, or rows. Literals and caller inputs can't be rows; rows only come from the database.

### Database nodes

```json
{ "kind": "run_query", "query": "cakes_by_flavour", "inputs": [{ "name": "flavour", "value": { "kind": "input", "name": "flavour" } }] }
{ "kind": "column", "row": { "kind": "variable", "name": "cake" }, "column": "slices_left" }
{ "kind": "save", "table": "cake_items", "values": [{ "name": "order", "value": … }, { "name": "slices", "value": … }] }
{ "kind": "refuse", "message": { "kind": "literal", "value": "Sorry, that cake is sold out." } }
```

- **`run_query`** runs a saved query by name and gives a list of rows. Each input the query declares must be given.
- **Rows** use the query's column names: columns of the `from` table are plain (`slices_left`), and columns of joined tables are prefixed (`flavours.name`).
- **`save`** is an upsert. With an `id`, it changes that row; columns left out keep their value. Without an `id` (or with an empty one), it adds a row. As a statement it just saves; as an expression it gives back the saved row. The database also has separate insert and update functions, but only upsert is exposed, so there's one block to learn.
- **`refuse`** stops the call with a message for the caller. It's the program saying no on purpose, so the editor shows it apart from errors.
- **`id`** is optional on every node. The compiler sets it to the block id, so errors can point at a block. Hand-written programs can leave it out.

Objects are strict: an unknown or mistyped key is an error, not silently ignored.

## Calling a procedure

`runProcedure(program, name, input, { database, queries })` checks each input against its declared type, with no conversion: `"5"` sent to a number input is an error. It then runs the body and returns the value, the log lines and the step count, or an error that points at the node involved. It never throws.

Each call is a transaction. On success the result has the new `database` and the `changes` it made (rows added and changed). If the call fails or refuses, nothing it saved is kept. See [visual programming](visual-programming.md) for the language rules and safety limits.

## Examples and tests

`packages/core/src/language/examples/programs/*.json` holds a few dozen example programs. Each one is a program plus calls with the result, error or log lines they should produce:

```json
{
  "description": "Joining text with an input.",
  "program": { "procedures": [ … ] },
  "calls": [
    { "procedure": "greet", "input": { "name": "Ada" }, "returns": "Hello, Ada!" },
    { "procedure": "greet", "input": { "name": 5 }, "error": "must be text" }
  ]
}
```

`examples.test.ts` validates and runs every file, and checks every procedure is called at least once. To test new behaviour, add a call or a new file. The test picks it up automatically. Database blocks are tested in `run/databaseBlocks.test.ts`, and `starterWorkspace.test.ts` runs the [cake shop](cake-shop.md) end to end.
