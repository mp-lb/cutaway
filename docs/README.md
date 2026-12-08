# Cutaway documentation

Keep project-specific engineering notes, architecture, and runbooks in
`docs/internals/`. Shared FSS Stack standards and extensions live in Forum;
read them from their stores rather than copying them into this project.

- [Visual programming](internals/visual-programming.md): how block programs are compiled, run and kept safe.
- [Program DSL](internals/dsl.md): the JSON format programs compile to, and the examples that test the interpreter.
- [Cake shop example](internals/cake-shop.md): Crumbs, the example app, its data model and its API.
- [Visual database design](internals/database.md): the table and link model, the data engine, and how deletes are explained.
- [Delivery policy](delivery-policy.md) — Eager commit and push policy for this repository.
- [FSS Stack audit process](../audit.md) — Process for comparing this workspace against a freshly generated FSS Stack reference.

The frontend examples in `docs/internals/examples/frontend/` are starting
points to adapt, not code to import directly.
