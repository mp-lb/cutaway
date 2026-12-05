import {
  cakeShopDatabase,
  cakeShopQueries,
  cakeShopSchema,
} from "@mp-lb/cutaway-core";
import type { DatabaseEditorState } from "./DatabaseEditorState";
import { layoutSchema } from "./layoutSchema";

/** The cake shop example with its rows and queries, laid out left to right. */
export const createExampleState = (): DatabaseEditorState => ({
  database: cakeShopDatabase(),
  layout: layoutSchema(cakeShopSchema),
  queries: cakeShopQueries,
});
