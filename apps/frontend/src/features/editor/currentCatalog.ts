import type { DatabaseCatalog } from "./DatabaseCatalog";

let catalog: DatabaseCatalog = { queries: [], tables: [] };

/**
 * The current catalog, read by the database blocks' dropdowns and toolbox
 * category. Blockly reads these outside React, so they live here.
 */
export const currentCatalog = {
  get: (): DatabaseCatalog => catalog,
  set: (next: DatabaseCatalog) => {
    catalog = next;
  },
};
