import { writeStoredJson } from "@/lib/writeStoredJson";
import { workspaceStorageKey } from "./workspaceStorageKey";

/** Saves the block workspace in this browser, or forgets it. */
export const writeStoredWorkspace = (workspace: object | undefined) =>
  writeStoredJson(workspaceStorageKey, workspace);
