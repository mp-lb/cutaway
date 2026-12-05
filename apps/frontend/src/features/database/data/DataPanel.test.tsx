import "@testing-library/jest-dom/vitest";
import { findTable } from "@mp-lb/cutaway-core";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useDatabaseEditor } from "../state/useDatabaseEditor";
import { DataPanel } from "./DataPanel";

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
});

/** The data panel wired to the real editor state, showing one table. */
function Harness({ tableName }: { tableName: string }) {
  const editor = useDatabaseEditor();
  const table = findTable(editor.database.schema, tableName);

  return table ? <DataPanel editor={editor} table={table} /> : null;
}

describe("DataPanel", () => {
  it("explains every row a cascading delete removes", async () => {
    const user = userEvent.setup();

    render(<Harness tableName="customers" />);
    await user.click(screen.getByLabelText("Delete row 1"));

    const summary = screen.getByRole("status");

    expect(summary).toHaveTextContent("Deleted customers row 1.");
    expect(summary).toHaveTextContent(
      'Also deleted orders row 2, because its "customer" linked to customers row 1.',
    );

    expect(summary).toHaveTextContent("Also deleted order_items row");
    expect(screen.queryByLabelText("Delete row 1")).not.toBeInTheDocument();
  });

  it("refuses a delete that another row blocks, and keeps the row", async () => {
    const user = userEvent.setup();

    render(<Harness tableName="products" />);
    await user.click(screen.getByLabelText("Delete row 2"));

    expect(screen.getByRole("status")).toHaveTextContent(
      "Can't delete products row 2",
    );

    expect(
      screen.getByRole("button", { name: "order_items row 2" }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Delete row 2")).toBeInTheDocument();
  });

  it("empties links when the linked row is deleted", async () => {
    const user = userEvent.setup();

    render(<Harness tableName="categories" />);
    await user.click(screen.getByLabelText("Delete row 1"));

    expect(screen.getByRole("status")).toHaveTextContent(
      'Emptied "category" on products row 4, because it linked to categories row 1.',
    );
  });
});
