import type { CompileProblem } from "../program/CompileProblem";
import type { Endpoint } from "../program/Endpoint";
import type { SerializedBlock } from "./SerializedWorkspace";
import { compileStatementChain } from "./compileStatementChain";
import { connectedBlock } from "./connectedBlock";
import { fieldText } from "./fieldText";
import { isValidName } from "./isValidName";
import { parseInputNames } from "./parseInputNames";

type EndpointResult = {
  endpoint: Endpoint;
  problems: CompileProblem[];
};

const headerProblems = (
  block: SerializedBlock,
  name: string,
  inputs: string[],
): CompileProblem[] => {
  const messages: string[] = [];

  if (!isValidName(name)) {
    messages.push(
      `"${name}" isn't a valid endpoint name. Use letters, numbers and underscores, starting with a letter.`,
    );
  }

  for (const input of inputs.filter((input) => !isValidName(input))) {
    messages.push(
      `"${input}" isn't a valid input name. Use letters, numbers and underscores, starting with a letter.`,
    );
  }

  if (new Set(inputs).size !== inputs.length) {
    messages.push("Two inputs have the same name.");
  }

  return messages.map((message) => ({ blockId: block.id, message }));
};

/** Compiles an endpoint block and the steps inside it. */
export const compileEndpoint = (
  block: SerializedBlock,
  variableNames: Map<string, string>,
): EndpointResult => {
  const name = fieldText(block, "NAME").trim();
  const inputs = parseInputNames(fieldText(block, "INPUTS"));

  const context = {
    variableNames,
    inputs,
    problems: headerProblems(block, name, inputs),
  };

  const body = compileStatementChain(connectedBlock(block, "BODY"), context);
  return {
    endpoint: { blockId: block.id, name, inputs, body },
    problems: context.problems,
  };
};
