/** The kinds of value an endpoint input can accept. */
export const inputTypes = ["number", "text", "boolean", "list"] as const;

export type InputType = (typeof inputTypes)[number];
