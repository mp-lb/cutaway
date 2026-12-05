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

const addWorkspace: SerializedWorkspace = {
  blocks: {
    blocks: [
      {
        type: "cutaway_endpoint",
        id: "endpoint",
        fields: { NAME: "add", INPUTS: "a, b" },
        inputs: {
          BODY: {
            block: {
              type: "cutaway_return",
              id: "return",
              inputs: {
                VALUE: {
                  block: {
                    type: "math_arithmetic",
                    id: "sum",
                    fields: { OP: "ADD" },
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
};

function Harness({
  onShowBlock = vi.fn(),
}: {
  onShowBlock?: (id: string) => void;
}) {
  const [result, setResult] = useState<RunResult>();

  return (
    <RunPanel
      onResult={setResult}
      onShowBlock={onShowBlock}
      program={compileWorkspace(addWorkspace)}
      result={result}
    />
  );
}

describe("RunPanel", () => {
  it("calls an endpoint with the typed inputs and shows the result", async () => {
    const user = userEvent.setup();

    render(<Harness />);

    await user.type(screen.getByLabelText("a"), "2");
    await user.type(screen.getByLabelText("b"), "40");
    await user.click(screen.getByRole("button", { name: "Run" }));

    expect(screen.getByText("42")).toBeInTheDocument();
  });

  it("shows runtime errors with a link to the block", async () => {
    const user = userEvent.setup();
    const onShowBlock = vi.fn();

    render(<Harness onShowBlock={onShowBlock} />);

    await user.type(screen.getByLabelText("a"), "hello");
    await user.type(screen.getByLabelText("b"), "1");
    await user.click(screen.getByRole("button", { name: "Run" }));

    expect(screen.getByText(/use the "join" block/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show block" }));
    expect(onShowBlock).toHaveBeenCalledWith("sum");
  });

  it("lists compile problems", () => {
    render(
      <RunPanel
        onResult={vi.fn()}
        onShowBlock={vi.fn()}
        program={{
          endpoints: [],
          problems: [{ blockId: "x", message: 'The "value" slot is empty.' }],
        }}
        result={undefined}
      />,
    );

    expect(screen.getByText("Fix these to run")).toBeInTheDocument();
    expect(screen.getByText('The "value" slot is empty.')).toBeInTheDocument();
  });
});
