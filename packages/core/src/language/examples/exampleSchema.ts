import { z } from "zod";
import { valueSchema } from "../values/valueSchema";

const expectedCall = z.strictObject({
  procedure: z.string(),
  input: z.record(z.string(), z.unknown()),
  /** The value the call should return. */
  returns: valueSchema.optional(),
  /** Text the error message should contain, for calls that should fail. */
  error: z.string().optional(),
  /** Every log line, in order, when given. */
  logs: z.array(z.string()).optional(),
  /** A fixed value for the random source, between 0 and 1. */
  random: z.number().min(0).max(1).optional(),
});

/**
 * An example file: a DSL program plus calls with the results they should
 * give. The program stays as raw JSON so the test can check it parses.
 */
export const exampleSchema = z.strictObject({
  description: z.string(),
  program: z.unknown(),
  calls: z
    .array(expectedCall)
    .min(1)
    .refine(
      (calls) => calls.every((call) => "error" in call !== "returns" in call),
      {
        message: "Each call needs exactly one of returns or error.",
      },
    ),
});

export type Example = z.infer<typeof exampleSchema>;
export type ExpectedCall = Example["calls"][number];
