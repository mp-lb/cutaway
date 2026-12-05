import type { Statement } from "../program/Statement";
import type { ExecutionContext } from "./ExecutionContext";
import type { ExecutionSignal } from "./ExecutionSignal";
import { countStep } from "./countStep";
import { evaluateExpression } from "./evaluateExpression";
import { requireBoolean } from "./requireBoolean";
import { requireList } from "./requireList";
import { requireNumber } from "./requireNumber";

type LoopStatement = Extract<
  Statement,
  { kind: "repeat" | "repeat_while" | "for_each" }
>;

type RunBody = (
  statements: Statement[],
  context: ExecutionContext,
) => ExecutionSignal | undefined;

/** Runs a loop. Every pass counts as a step, even with nothing inside. */
export const executeLoop = (
  loop: LoopStatement,
  context: ExecutionContext,
  runBody: RunBody,
): ExecutionSignal | undefined => {
  const { blockId } = loop;

  if (loop.kind === "repeat") {
    const times = requireNumber(
      evaluateExpression(loop.times, context),
      blockId,
      '"repeat"',
    );

    for (let pass = 0; pass < Math.floor(times); pass += 1) {
      countStep(context, blockId);
      const signal = runBody(loop.body, context);
      if (signal) return signal;
    }

    return undefined;
  }

  if (loop.kind === "repeat_while") {
    for (;;) {
      countStep(context, blockId);

      const condition = requireBoolean(
        evaluateExpression(loop.condition, context),
        blockId,
        `"repeat ${loop.mode}"`,
      );

      if (loop.mode === "while" ? !condition : condition) return undefined;
      const signal = runBody(loop.body, context);
      if (signal) return signal;
    }
  }

  const list = requireList(
    evaluateExpression(loop.list, context),
    blockId,
    '"for each"',
  );

  for (const item of [...list]) {
    countStep(context, blockId);
    context.variables.set(loop.name, item);
    const signal = runBody(loop.body, context);
    if (signal) return signal;
  }

  return undefined;
};
