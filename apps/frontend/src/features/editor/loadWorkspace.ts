import type * as Blockly from "blockly";
import {
  starterWorkspace,
  type SerializedWorkspace,
} from "@mp-lb/cutaway-core";
import { appendGradually } from "./appendGradually";

/**
 * Loads saved blocks, falling back to the example if they can't be read.
 * Blocks appear gradually; resolves to false if `cancelled` cut it short.
 */
export const loadWorkspace = async (
  workspace: Blockly.WorkspaceSvg,
  state: object | undefined,
  cancelled: () => boolean,
): Promise<boolean> => {
  const loadStarter = () =>
    appendGradually(workspace, starterWorkspace, { stack: true, cancelled });

  if (!state) return loadStarter();

  try {
    return await appendGradually(workspace, state as SerializedWorkspace, {
      stack: false,
      cancelled,
    });
  } catch {
    return loadStarter();
  }
};
