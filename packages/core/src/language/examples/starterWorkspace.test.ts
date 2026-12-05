import { describe, expect, it } from "vitest";
import { compileWorkspace } from "../compile/compileWorkspace";
import { withoutIds } from "../dsl/withoutIds";
import { loadExamples } from "./loadExamples";
import { starterWorkspace } from "./starterWorkspace";

/*
 * The blocks people see when they first open Cutaway must compile cleanly to
 * the program in programs/starter.json, whose calls the example tests run.
 */
describe("starterWorkspace", () => {
  const compiled = compileWorkspace(starterWorkspace);
  const starter = new Map(loadExamples()).get("starter");

  it("compiles without problems", () => {
    expect(compiled.problems).toEqual([]);
  });

  it("compiles to exactly the starter example program", () => {
    expect(withoutIds(compiled.program)).toEqual(starter?.program);
  });
});
