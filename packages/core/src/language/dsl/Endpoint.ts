import type { InputType } from "./InputType";
import type { Statement } from "./Statement";

export type EndpointInput = {
  name: string;
  type: InputType;
};

/** A named function that a client (the form, or later the chatbot) can call. */
export type Endpoint = {
  id?: string;
  name: string;
  inputs: EndpointInput[];
  body: Statement[];
};
