# Cake shop example

Crumbs is the example app that Cutaway ships with. It gives the database, the logic and (later) the chatbot one shared story, and it sets the bar the logic editor has to clear: you should be able to build all of Crumbs with blocks.

## The story

Crumbs is a small cake shop.

- **Cakes are one of a kind.** Each row in `cakes` is a real cake in the counter: "Midnight fudge", a chocolate layer cake with ganache, cut into 12 slices. You can buy it whole, or buy slices until it runs out. Once someone takes a slice, nobody can buy it whole.
- **Treats are stocked.** Muffins, cookies, brownies and macarons have a quantity in stock that goes down as they sell.
- **Orders start as a basket.** A customer starts an order, adds cakes and treats, then checks out. Stock only comes out at checkout, so you can watch `slices_left` and `in_stock` drop in the query view as orders are placed.

A demo chat might go:

> **Customer:** What chocolate cakes have you got?
> **Bot:** *(calls `find_cakes`)* Midnight fudge, a layer cake with chocolate ganache, all 12 slices left. And a chocolate orange bundt with 7 slices left.
> **Customer:** Two slices of the fudge and a brownie please. I'm Sam, sam@example.com.
> **Bot:** *(calls `start_order`, `add_slices`, `add_treats`)* That's £15.75 in your basket.
> **Customer:** Great, check out.
> **Bot:** *(calls `checkout`)* Done! Order 4 is placed.

Then in the query view, Midnight fudge has 10 slices left and there are 5 brownies.

## Data model

| Table | Columns | Notes |
| --- | --- | --- |
| `flavours` | name | chocolate, lemon, red velvet… |
| `cakes` | name, flavour →, style, topping, slices, slices_left, whole_price, slice_price | One row per real cake. Whole is always cheaper than every slice. |
| `treats` | name, flavour → (optional), price, in_stock | Stocked items. |
| `customers` | name, email | Email is unique, so it identifies a returning customer. |
| `orders` | customer →, status | `basket`, then `placed` at checkout. |
| `cake_items` | order →, cake →, whole, slices, price | `slices` is how many slices it takes; a whole cake takes them all. |
| `treat_items` | order →, treat →, quantity, price | |

`price` on an item is what that line costs, fixed when it was added. Changing a cake's price later doesn't change orders already made.

Delete rules teach the edge cases:

- Deleting a customer deletes their orders and those orders' items (cascade).
- A cake or treat that's been ordered can't be deleted (block).
- A flavour can't be deleted while a cake uses it (block), but treats just lose theirs (clear).

The example data has 10 cakes (one sold out, a few partly sold), 6 treats (one sold out, two running low), 3 customers, 2 placed orders and 1 basket. Schema, data and queries live in `packages/core/src/database/examples/`.

## API

The app's API is a set of procedures: named calls with typed inputs, like functions. There's no HTTP; a client (the chatbot, or the "Try it" panel) just calls a procedure by name. Any procedure can refuse with a message, like "Sorry, only 3 slices of Carrot and walnut are left".

### Browsing

| Procedure | Inputs | Returns |
| --- | --- | --- |
| `list_cakes` | none | Cakes with any slices left: name, flavour, style, topping, slices left, whole price (only if uncut), slice price. |
| `find_cakes` | `flavour: text` | The same, for one flavour. |
| `list_treats` | none | Treats in stock: name, flavour, price, how many are left. |

### Ordering

| Procedure | Inputs | Returns | Rules |
| --- | --- | --- | --- |
| `start_order` | `name: text`, `email: text` | Order number | Reuses the customer with that email, or adds one. Creates a basket. |
| `add_slices` | `order: number`, `cake: number`, `slices: number` | Basket total | The order must be a basket. At least 1 slice, and no more than are left. |
| `add_whole_cake` | `order: number`, `cake: number` | Basket total | The order must be a basket. The cake must be uncut. |
| `add_treats` | `order: number`, `treat: number`, `quantity: number` | Basket total | The order must be a basket. No more than are in stock. |
| `view_order` | `order: number` | Each item with its price, the total, and the status | |
| `checkout` | `order: number` | Total paid | The basket must have something in it. Checks stock again, since someone else may have bought it first, then takes it out of stock and marks the order placed. |

## What the logic editor needs

Building Crumbs will need features the logic editor doesn't have yet:

- **Procedures** instead of "endpoints", to match the RPC model.
- **Query inputs**, such as a flavour or an order number, so a saved query can be reused with different values.
- **Blocks that run saved queries** and work with the rows they return.
- **Rows as values**, so a block can read `cake.slices_left`.
- **Blocks that change data**: add a row, update a row.
- **Refusing with a message**, for every rule in the tables above.
