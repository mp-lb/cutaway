# Cake shop example

Crumbs is the example app that Cutaway ships with. It gives the database, the logic and (later) the chatbot one shared story, and it sets the bar the logic editor has to clear: you should be able to build all of Crumbs with blocks.

## The story

Crumbs is a small online cake shop. It's deliberately plain e-commerce: browse, add to a basket, check out. Most people who've imagined building a website have imagined a shop.

- **Cakes are one of a kind.** Each row in `cakes` is a real cake in the counter: "Midnight fudge", a chocolate layer cake with ganache, cut into 12 slices. You can buy it whole, or buy slices until it runs out. Once someone takes a slice, nobody can buy it whole.
- **Orders start as a basket.** A customer starts an order, adds cakes, then checks out. Slices only come out of stock at checkout, so you can watch `slices_left` drop in the query view as orders are placed.

A demo chat might go:

> **Customer:** What chocolate cakes have you got?
> **Bot:** _(calls `find_cakes`)_ Midnight fudge, a layer cake with chocolate ganache, all 12 slices left. And a chocolate orange bundt with 7 slices left.
> **Customer:** Two slices of the fudge please. I'm Sam, sam@example.com.
> **Bot:** _(calls `start_order`, `add_slices`)_ That's £12 in your basket.
> **Customer:** Great, check out.
> **Bot:** _(calls `checkout`)_ Done! Order 4 is placed.

Then in the query view, Midnight fudge has 10 slices left, and nobody can buy it whole any more.

## Data model

| Table        | Columns                                                                        | Notes                                                              |
| ------------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `flavours`   | name                                                                           | chocolate, lemon, red velvet…                                      |
| `cakes`      | name, flavour →, style, topping, slices, slices_left, whole_price, slice_price | One row per real cake. Whole is always cheaper than every slice.   |
| `customers`  | name, email                                                                    | Email is unique, so it identifies a returning customer.            |
| `orders`     | customer →, status                                                             | `basket`, then `placed` at checkout.                               |
| `cake_items` | order →, cake →, whole, slices, price                                          | `slices` is how many slices it takes; a whole cake takes them all. |

`price` on an item is what that line costs, fixed when it was added. Changing a cake's price later doesn't change orders already made.

Delete rules teach the edge cases:

- Deleting a customer deletes their orders and those orders' items (cascade).
- A cake that's been ordered can't be deleted (block).
- A flavour can't be deleted while a cake uses it (block).

The example data has 10 cakes (one sold out, a few partly sold), 3 customers, 2 placed orders and 1 basket. Schema, data and queries live in `packages/core/src/database/examples/`.

## API

The app's API is a set of procedures: named calls with typed inputs, like functions. There's no HTTP; a client (the chatbot, or the "Try it" panel) just calls a procedure by name. Any procedure can refuse with a message, like "Sorry, only 3 slices of Carrot and walnut are left".

### Browsing

| Procedure    | Inputs          | Returns                                                                                                           |
| ------------ | --------------- | ----------------------------------------------------------------------------------------------------------------- |
| `list_cakes` | none            | Cakes with any slices left: name, flavour, style, topping, slices left, whole price (only if uncut), slice price. |
| `find_cakes` | `flavour: text` | The same, for one flavour.                                                                                        |

### Ordering

| Procedure        | Inputs                                            | Returns                                             | Rules                                                                                                                                                         |
| ---------------- | ------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `start_order`    | `name: text`, `email: text`                       | Order number                                        | Reuses the customer with that email, or adds one. Creates a basket.                                                                                           |
| `add_slices`     | `order: number`, `cake: number`, `slices: number` | Basket total                                        | The order must be a basket. At least 1 slice, and no more than are left.                                                                                      |
| `add_whole_cake` | `order: number`, `cake: number`                   | Basket total                                        | The order must be a basket. The cake must be uncut.                                                                                                           |
| `view_order`     | `order: number`                                   | Each item with its price, the total, and the status |                                                                                                                                                               |
| `checkout`       | `order: number`                                   | Total paid                                          | The basket must have something in it. Checks stock again, since someone else may have bought it first, then takes it out of stock and marks the order placed. |

## Built with blocks

The default workspace is all of Crumbs, built from blocks (`packages/core/src/language/examples/starterWorkspace.ts`). It uses:

- **Query inputs**, such as a flavour or an order number, so one saved query works for any value.
- **"Run query" blocks** that return rows, and **"column of row"** blocks to read `slices_left` from a cake.
- **"Save to" blocks** that add or change a row.
- **"Refuse with"** for every rule in the tables above.
- **Transactions.** Each call saves everything or nothing, so a checkout that runs out of stock halfway changes no cakes.

`starterWorkspace.test.ts` runs the demo chat above against the example data.
