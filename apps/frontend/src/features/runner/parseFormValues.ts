import {
  parseFormValue,
  type Procedure,
  type Value,
} from "@mp-lb/cutaway-core";

type ParsedForm =
  | { ok: true; args: Record<string, Value> }
  | { ok: false; errors: Record<string, string> };

/** Converts every form field to its input's type, collecting any errors. */
export const parseFormValues = (
  procedure: Procedure,
  values: Record<string, string>,
): ParsedForm => {
  const args: Record<string, Value> = {};
  const errors: Record<string, string> = {};

  for (const { name, type } of procedure.inputs) {
    const parsed = parseFormValue(name, values[name] ?? "", type);

    if (parsed.ok) args[name] = parsed.value;
    else errors[name] = parsed.message;
  }

  return Object.keys(errors).length > 0
    ? { ok: false, errors }
    : { ok: true, args };
};
