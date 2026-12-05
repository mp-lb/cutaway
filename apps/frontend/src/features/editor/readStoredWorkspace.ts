import { readStoredJson } from "@/lib/readStoredJson";
import { workspaceStorageKey } from "./workspaceStorageKey";

/** The block workspace saved in this browser, if there is one. */
export const readStoredWorkspace = (): object | undefined => {
  const stored = readStoredJson(workspaceStorageKey);

  return typeof stored === "object" && stored !== null ? stored : undefined;
};
