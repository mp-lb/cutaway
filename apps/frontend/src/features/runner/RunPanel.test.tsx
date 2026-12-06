import "@testing-library/jest-dom/vitest";
import {
  compileWorkspace,
  type RunResult,
  type SerializedWorkspace,
} from "@mp-lb/cutaway-core";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RunPanel } from "./RunPanel";

afterEach(() => {
  cleanup();
});

const input = (id: string, name: string) => ({
  type: "cutaway_input",
  id,
  fields: { NAME: name },
});

const calculator = (op: "ADD" | "DIVIDE"): SerializedWorkspace => ({
  blocks: {
    blocks: [
      {
        type: "cutaway_procedure",
        id: "procedure",
        fields: { NAME: "calculate", INPUTS: "a: number, b: number" },
        inputs: {
          BODY: {
            block: {
              type: "cutaway_return",
              id: "return",
              inputs: {
                VALUE: {
                  block: {
                    type: "math_arithmetic",
                    id: "maths",
                    fields: { OP: op },
                    inputs: {
                      A: { block: input("a", "a") },
                      B: { block: input("b", "b") },
                    },
                  },
                },
              },
            },
          },
        },
      },
    ],
  },
});

type HarnessProps = {
  workspace: SerializedWorkspace;
  onShowBlock?: (nodeId: string) => void;
};

function Harness({ workspace, onShowBlock = vi.fn() }: HarnessProps) {
  const [result, setResult] = useState<RunResult>();

  return (
    <RunPanel
      compiled={compileWorkspace(workspace)}
      onResult={setResult}
      onShowBlock={onShowBlock}
      result={result}
    />
  );
}

const fillAndRun = async (a: string, b: string) => {
  const user = userEvent.setup();

  if (a) await user.type(screen.getByRole("textbox", { name: /^a/ }), a);
  if (b) await user.type(screen.getByRole("textbox", { name: /^b/ }), b);
  await user.click(screen.getByRole("button", { name: "Run" }));

  return user;
};

describe("RunPanel", () => {
  it("converts fields to their input types and shows the result", async () => {
    render(<Harness workspace={calculator("ADD")} />);

    await fillAndRun("2", "40");

    expect(screen.getByText("42")).toBeInTheDocument();
  });

  it("explains fields that don't match their type, without running", async () => {
    const onShowBlock = vi.fn();

    render(<Harness onShowBlock={onShowBlock} workspace={calculator("ADD")} />);

    await fillAndRun("hello", "");

    expect(screen.getByText('Input "a" must be a number.')).toBeInTheDocument();
    expect(screen.getByText('Input "b" must be a number.')).toBeInTheDocument();
    expect(screen.queryByText("Returned")).not.toBeInTheDocument();
  });

  it("shows runtime errors with a link to the block", async () => {
    const onShowBlock = vi.fn();

    render(
      <Harness onShowBlock={onShowBlock} workspace={calculator("DIVIDE")} />,
    );

    const user = await fillAndRun("1", "0");

    expect(screen.getByText("Can't divide by zero.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show block" }));
    expect(onShowBlock).toHaveBeenCalledWith("maths");
  });

  it("lists compile problems", () => {
    render(
      <RunPanel
        compiled={{
          program: { procedures: [] },
          problems: [{ nodeId: "x", message: 'The "value" slot is empty.' }],
        }}
        onResult={vi.fn()}
        onShowBlock={vi.fn()}
        result={undefined}
      />,
    );

    expect(screen.getByText("Fix these to run")).toBeInTheDocument();
    expect(screen.getByText('The "value" slot is empty.')).toBeInTheDocument();
  });
});
