import type { Problem } from "./Problem";
import type { Program } from "./Program";
import { checkProgram } from "./checkProgram";
import { programSchema } from "./programSchema";

export type ParseProgramResult =
  | { ok: true; program: Program }
  | { ok: false; problems: Problem[] };

/**
 * Validates untrusted JSON as a program: first its shape, then the rules the
 * shape can't express. Any problem rejects the whole program.
 */
export const parseProgram = (json: unknown): ParseProgramResult => {
  const parsed = programSchema.safeParse(json);

  if (!parsed.success) {
    return {
      ok: false,
      problems: parsed.error.issues.map((issue) => ({
        message: `${issue.path.join(".") || "program"}: ${issue.message}`,
      })),
    };
  }

  const problems = checkProgram(parsed.data).flatMap((check) => check.problems);

  return problems.length > 0
    ? { ok: false, problems }
    : { ok: true, program: parsed.data };
};
