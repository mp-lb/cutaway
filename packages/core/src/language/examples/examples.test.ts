import { describe, expect, it } from "vitest";
import { parseProgram } from "../dsl/parseProgram";
import type { Program } from "../dsl/Program";
import { runProcedure } from "../run/runProcedure";
import { describeCall } from "./describeCall";
import { loadExamples } from "./loadExamples";

/*
 * Runs every example program in ./programs through the interpreter. To test
 * new behaviour, add a call to an example or add a new example file.
 */

const examples = loadExamples();

const parseExampleProgram = (json: unknown): Program => {
  const parsed = parseProgram(json);

  if (!parsed.ok) throw new Error(JSON.stringify(parsed.problems, null, 2));

  return parsed.program;
};

describe("examples", () => {
  it("has a few dozen examples", () => {
    expect(examples.length).toBeGreaterThanOrEqual(30);
  });

  describe.each(examples)("%s", (_name, example) => {
    const program = parseExampleProgram(example.program);

    it("calls every procedure at least once", () => {
      const called = new Set(example.calls.map(({ procedure }) => procedure));

      expect(
        program.procedures
          .map(({ name }) => name)
          .filter((name) => !called.has(name)),
      ).toEqual([]);
    });

    it.each(example.calls.map((call) => [describeCall(call), call] as const))(
      "%s",
      (_label, call) => {
        const random = call.random;

        const result = runProcedure(program, call.procedure, call.input, {
          ...(random === undefined ? {} : { random: () => random }),
        });

        if (call.error === undefined) {
          expect(result).toMatchObject({ ok: true, value: call.returns });
        } else {
          expect(result.ok).toBe(false);
          expect(result.ok ? undefined : result.error.message).toContain(
            call.error,
          );
        }

        if (call.logs) {
          expect(result.logs.map(({ text }) => text)).toEqual(call.logs);
        }
      },
    );
  });
});
