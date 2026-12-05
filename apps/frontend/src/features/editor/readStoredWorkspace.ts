import { workspaceStorageKey } from "./workspaceStorageKey";

/** The workspace saved in this browser, if there is one. */
export const readStoredWorkspace = (): object | undefined => {
  try {
    const stored = localStorage.getItem(workspaceStorageKey);
    const parsed: unknown = stored ? JSON.parse(stored) : undefined;

    return typeof parsed === "object" && parsed !== null ? parsed : undefined;
  } catch {
    return undefined;
  }
};
