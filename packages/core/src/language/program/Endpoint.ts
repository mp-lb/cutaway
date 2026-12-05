import type { Statement } from "./Statement";

/** A named function that a client (the form, or later the chatbot) can call. */
export type Endpoint = {
  blockId: string;
  name: string;
  inputs: string[];
  body: Statement[];
};
