import { workspaceStorageKey } from "./workspaceStorageKey";

/** Saves the workspace in this browser. Saving is best effort. */
export const writeStoredWorkspace = (workspace: object | undefined) => {
  try {
    if (workspace) {
      localStorage.setItem(workspaceStorageKey, JSON.stringify(workspace));
    } else {
      localStorage.removeItem(workspaceStorageKey);
    }
  } catch {
    // Storage can be full or blocked; the editor keeps working without it.
  }
};
