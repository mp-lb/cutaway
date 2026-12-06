import "@testing-library/jest-dom/vitest";
import {
  cakeShopDatabase,
  cakeShopQueries,
  compileWorkspace,
  type Database,
  type RunResult,
  type SerializedWorkspace,
} from "@mp-lb/cutaway-core";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RunPanel } from "./RunPanel";

const shop = cakeShopDatabase();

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

/** A procedure that adds a flavour, refusing when it's called "liquorice". */
const addFlavour: SerializedWorkspace = {
  blocks: {
    blocks: [
      {
        type: "cutaway_procedure",
        id: "procedure",
        fields: { NAME: "add_flavour", INPUTS: "name: text" },
        inputs: {
          BODY: {
            block: {
              type: "controls_if",
              id: "if",
              inputs: {
                IF0: {
                  block: {
                    type: "logic_compare",
                    id: "compare",
                    fields: { OP: "EQ" },
                    inputs: {
                      A: { block: input("name", "name") },
                      B: {
                        block: {
                          type: "text",
                          id: "liquorice",
                          fields: { TEXT: "liquorice" },
                        },
                      },
                    },
                  },
                },
                DO0: {
                  block: {
                    type: "cutaway_refuse",
                    id: "refuse",
                    inputs: {
                      MESSAGE: {
                        block: {
                          type: "text",
                          id: "message",
                          fields: { TEXT: "Sorry, no liquorice." },
                        },
                      },
                    },
                  },
                },
              },
              next: {
                block: {
                  type: "cutaway_save",
                  id: "save",
                  fields: { TABLE: "flavours" },
                  extraState: { columns: ["name"] },
                  inputs: {
                    COLUMN_name: { block: input("name-value", "name") },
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

type HarnessProps = {
  workspace: SerializedWorkspace;
  onShowBlock?: (nodeId: string) => void;
  onDatabaseChange?: (database: Database) => void;
};

function Harness({
  workspace,
  onShowBlock = vi.fn(),
  onDatabaseChange = vi.fn(),
}: HarnessProps) {
  const [result, setResult] = useState<RunResult>();

  return (
    <RunPanel
      compiled={compileWorkspace(workspace)}
      database={shop}
      onDatabaseChange={onDatabaseChange}
      queries={cakeShopQueries}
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

  it("saves rows to the database and lists them", async () => {
    const onDatabaseChange = vi.fn();
    const user = userEvent.setup();

    render(
      <Harness onDatabaseChange={onDatabaseChange} workspace={addFlavour} />,
    );

    await user.type(screen.getByRole("textbox", { name: /^name/ }), "mango");
    await user.click(screen.getByRole("button", { name: "Run" }));

    expect(screen.getByText("Added flavours row 8.")).toBeInTheDocument();
    expect(onDatabaseChange).toHaveBeenCalledOnce();
  });

  it("shows refusals apart from errors, saving nothing", async () => {
    const onDatabaseChange = vi.fn();
    const user = userEvent.setup();

    render(
      <Harness onDatabaseChange={onDatabaseChange} workspace={addFlavour} />,
    );

    await user.type(
      screen.getByRole("textbox", { name: /^name/ }),
      "liquorice",
    );

    await user.click(screen.getByRole("button", { name: "Run" }));

    expect(screen.getByText("Refused")).toBeInTheDocument();
    expect(screen.getByText("Sorry, no liquorice.")).toBeInTheDocument();
    expect(onDatabaseChange).not.toHaveBeenCalled();
  });

  it("lists compile problems", () => {
    render(
      <RunPanel
        compiled={{
          program: { procedures: [] },
          problems: [{ nodeId: "x", message: 'The "value" slot is empty.' }],
        }}
        database={shop}
        onDatabaseChange={vi.fn()}
        onResult={vi.fn()}
        onShowBlock={vi.fn()}
        queries={[]}
        result={undefined}
      />,
    );

    expect(screen.getByText("Fix these to run")).toBeInTheDocument();
    expect(screen.getByText('The "value" slot is empty.')).toBeInTheDocument();
  });
});
