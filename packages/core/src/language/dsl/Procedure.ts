import type { InputType } from "./InputType";
import type { Statement } from "./Statement";

export type ProcedureInput = {
  name: string;
  type: InputType;
};

/** A named function that a client (the form, or later the chatbot) can call. */
export type Procedure = {
  id?: string;
  name: string;
  inputs: ProcedureInput[];
  body: Statement[];
};
