import type { ProcedureInput } from "../dsl/Procedure";
import { inputTypes, type InputType } from "../dsl/InputType";

type InputDeclarations = {
  inputs: ProcedureInput[];
  problems: string[];
};

const typeList = inputTypes.join(", ");

const isInputType = (type: string): type is InputType =>
  (inputTypes as readonly string[]).includes(type);

/**
 * Reads a procedure's inputs field, such as "price: number, note: text".
 * Every input needs a type so callers know what to send.
 */
export const parseInputDeclarations = (text: string): InputDeclarations => {
  const result: InputDeclarations = { inputs: [], problems: [] };

  const declarations = text
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part !== "");

  for (const declaration of declarations) {
    const [rawName = "", rawType, ...rest] = declaration.split(":");
    const name = rawName.trim();
    const type = rawType?.trim().toLowerCase() ?? "";

    if (rawType === undefined || rest.length > 0) {
      result.problems.push(
        `Give "${name}" a type, like "${name}: number". Types are ${typeList}.`,
      );
    } else if (!isInputType(type)) {
      result.problems.push(`"${type}" isn't a type. Types are ${typeList}.`);
    }

    result.inputs.push({ name, type: isInputType(type) ? type : "text" });
  }

  return result;
};
