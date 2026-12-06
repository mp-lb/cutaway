/** The kinds of value a procedure input can accept. */
export const inputTypes = ["number", "text", "boolean", "list"] as const;

export type InputType = (typeof inputTypes)[number];
