import { allExpressions } from "./allExpressions";
import type { Endpoint } from "./Endpoint";
import { isValidName } from "./isValidName";
import type { Problem } from "./Problem";

const nameRule =
  "Use letters, numbers and underscores, starting with a letter.";

/**
 * Checks the parts of an endpoint the schema can't: valid and unique names,
 * and that every input it reads is one it declares.
 */
export const checkEndpoint = (endpoint: Endpoint): Problem[] => {
  const problems: Problem[] = [];

  const atEndpoint = (message: string) =>
    problems.push({ nodeId: endpoint.id, message });

  const inputNames = endpoint.inputs.map(({ name }) => name);

  if (!isValidName(endpoint.name)) {
    atEndpoint(`"${endpoint.name}" isn't a valid endpoint name. ${nameRule}`);
  }

  for (const name of inputNames.filter((name) => !isValidName(name))) {
    atEndpoint(`"${name}" isn't a valid input name. ${nameRule}`);
  }

  if (new Set(inputNames).size !== inputNames.length) {
    atEndpoint("Two inputs have the same name.");
  }

  for (const expression of allExpressions(endpoint.body)) {
    if (expression.kind === "input" && !inputNames.includes(expression.name)) {
      problems.push({
        nodeId: expression.id,
        message: `This endpoint has no input called "${expression.name}".`,
      });
    }
  }

  return problems;
};
