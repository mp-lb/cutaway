import type { ConditionalBranch, Statement } from "../dsl/Statement";
import type { CompileTools } from "./CompileTools";
import type { SerializedBlock } from "./SerializedWorkspace";
import { allDefined } from "./allDefined";
import { compileNamedValues } from "./compileNamedValues";
import { extraStateNames } from "./extraStateNames";
import { fieldText } from "./fieldText";

type StatementCompiler = (
  block: SerializedBlock,
  tools: CompileTools,
) => Statement | undefined;

const branchCount = (block: SerializedBlock) => {
  const state = block.extraState as { elseIfCount?: unknown } | undefined;
  return 1 + (typeof state?.elseIfCount === "number" ? state.elseIfCount : 0);
};

const hasElse = (block: SerializedBlock) => {
  const state = block.extraState as { hasElse?: unknown } | undefined;
  return state?.hasElse === true;
};

const compileBranch = (
  tools: CompileTools,
  index: number,
): ConditionalBranch | undefined => {
  const condition = tools.value(`IF${index}`, "condition");
  const body = tools.statements(`DO${index}`);
  return condition && { condition, body };
};

/** Compilers for every block that does something, by block type. */
export const statementCompilers: Record<string, StatementCompiler> = {
  variables_set: (block, tools) => {
    const parts = [
      tools.variable("VAR"),
      tools.value("VALUE", "value"),
    ] as const;

    if (!allDefined(parts)) return undefined;
    const [name, value] = parts;
    return { id: block.id, kind: "set", name, value };
  },
  math_change: (block, tools) => {
    const parts = [
      tools.variable("VAR"),
      tools.value("DELTA", "amount"),
    ] as const;

    if (!allDefined(parts)) return undefined;
    const [name, by] = parts;
    return { id: block.id, kind: "change", name, by };
  },
  controls_if: (block, tools) => {
    const branches = Array.from({ length: branchCount(block) }, (_, index) =>
      compileBranch(tools, index),
    );

    const otherwise = hasElse(block) ? tools.statements("ELSE") : [];
    if (!allDefined(branches)) return undefined;
    return { id: block.id, kind: "if", branches, otherwise };
  },
  controls_repeat_ext: (block, tools) => {
    const times = tools.value("TIMES", "times");
    const body = tools.statements("DO");
    return times && { id: block.id, kind: "repeat", times, body };
  },
  controls_whileUntil: (block, tools) => {
    const mode = fieldText(block, "MODE") === "UNTIL" ? "until" : "while";
    const condition = tools.value("BOOL", "condition");
    const body = tools.statements("DO");
    return (
      condition && {
        id: block.id,
        kind: "repeat_while",
        mode,
        condition,
        body,
      }
    );
  },
  controls_forEach: (block, tools) => {
    const parts = [tools.variable("VAR"), tools.value("LIST", "list")] as const;
    const body = tools.statements("DO");
    if (!allDefined(parts)) return undefined;
    const [name, list] = parts;
    return { id: block.id, kind: "for_each", name, list, body };
  },
  cutaway_list_add: (block, tools) => {
    const parts = [tools.variable("VAR"), tools.value("ITEM", "item")] as const;
    if (!allDefined(parts)) return undefined;
    const [name, item] = parts;
    return { id: block.id, kind: "add_to_list", name, item };
  },
  cutaway_log: (block, tools) => {
    const value = tools.value("VALUE", "value");
    return value && { id: block.id, kind: "log", value };
  },
  cutaway_return: (block, tools) => {
    const value = tools.value("VALUE", "value");
    return value && { id: block.id, kind: "return", value };
  },
  cutaway_save: (block, tools) => ({
    id: block.id,
    kind: "save",
    table: fieldText(block, "TABLE"),
    values:
      compileNamedValues(tools, {
        names: extraStateNames(block, "columns"),
        prefix: "COLUMN_",
        required: false,
      }) ?? [],
  }),
  cutaway_refuse: (block, tools) => {
    const message = tools.value("MESSAGE", "message");
    return message && { id: block.id, kind: "refuse", message };
  },
};
