import { use } from "react";
import { DatabaseEditorContext } from "./DatabaseEditorContext";

/** The database editor shared by every page. */
export const useEditor = () => {
  const editor = use(DatabaseEditorContext);

  if (!editor) throw new Error("useEditor needs an AppLayout above it.");

  return editor;
};
