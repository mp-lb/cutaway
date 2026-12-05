import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { exampleSchema, type Example } from "./exampleSchema";

const directory = join(import.meta.dirname, "programs");

/** Reads every example file in ./programs, by file name without ".json". */
export const loadExamples = (): [string, Example][] =>
  readdirSync(directory)
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => [
      file.replace(/\.json$/, ""),
      exampleSchema.parse(
        JSON.parse(readFileSync(join(directory, file), "utf8")),
      ),
    ]);
