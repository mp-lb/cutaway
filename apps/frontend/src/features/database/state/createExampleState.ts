import {
  generateSampleData,
  shopQueries,
  shopSchema,
} from "@mp-lb/cutaway-core";
import type { DatabaseEditorState } from "./DatabaseEditorState";
import { layoutSchema } from "./layoutSchema";

/** The shop example with sample rows and queries, laid out left to right. */
export const createExampleState = (): DatabaseEditorState => ({
  database: generateSampleData(shopSchema),
  layout: layoutSchema(shopSchema),
  queries: shopQueries,
});
