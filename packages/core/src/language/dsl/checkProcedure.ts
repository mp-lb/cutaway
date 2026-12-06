import { allExpressions } from "./allExpressions";
import type { Procedure } from "./Procedure";
import { isValidName } from "./isValidName";
import type { Problem } from "./Problem";

const nameRule =
  "Use letters, numbers and underscores, starting with a letter.";

/**
 * Checks the parts of a procedure the schema can't: valid and unique names,
 * and that every input it reads is one it declares.
 */
export const checkProcedure = (procedure: Procedure): Problem[] => {
  const problems: Problem[] = [];

  const atProcedure = (message: string) =>
    problems.push({ nodeId: procedure.id, message });

  const inputNames = procedure.inputs.map(({ name }) => name);

  if (!isValidName(procedure.name)) {
    atProcedure(
      `"${procedure.name}" isn't a valid procedure name. ${nameRule}`,
    );
  }

  for (const name of inputNames.filter((name) => !isValidName(name))) {
    atProcedure(`"${name}" isn't a valid input name. ${nameRule}`);
  }

  if (new Set(inputNames).size !== inputNames.length) {
    atProcedure("Two inputs have the same name.");
  }

  for (const expression of allExpressions(procedure.body)) {
    if (expression.kind === "input" && !inputNames.includes(expression.name)) {
      problems.push({
        nodeId: expression.id,
        message: `This procedure has no input called "${expression.name}".`,
      });
    }
  }

  return problems;
};
