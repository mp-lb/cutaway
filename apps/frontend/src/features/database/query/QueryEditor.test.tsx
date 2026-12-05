import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useDatabaseEditor } from "../state/useDatabaseEditor";
import { QueryEditor } from "./QueryEditor";

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
});

/** The query editor wired to the real editor state, showing one saved query. */
function Harness({ name }: { name: string }) {
  const editor = useDatabaseEditor();
  const saved = editor.queries.find((query) => query.name === name);

  return saved ? <QueryEditor editor={editor} saved={saved} /> : null;
}

describe("QueryEditor", () => {
  it("runs a saved query and shows it as SQL", () => {
    render(<Harness name="never_ordered" />);

    expect(screen.getByText(/^\d+ rows?$/)).toBeInTheDocument();
    expect(screen.getByText(/LEFT JOIN order_items/)).toHaveTextContent(
      "WHERE order_items.id IS NULL;",
    );
  });

  it("drops filters on a table when its join is removed", async () => {
    const user = userEvent.setup();

    render(<Harness name="never_ordered" />);
    await user.click(screen.getByLabelText("Remove join order_items"));

    expect(screen.queryByLabelText("Remove filter")).not.toBeInTheDocument();
    expect(screen.getByText("6 rows")).toBeInTheDocument();
    expect(screen.getByText(/SELECT \*/)).toHaveTextContent(
      "SELECT * FROM products;",
    );
  });

  it("refuses an invalid query name", async () => {
    const user = userEvent.setup();

    render(<Harness name="never_ordered" />);

    const name = screen.getByLabelText("Query name");

    await user.clear(name);
    await user.type(name, "Bad Name{Enter}");

    expect(screen.getByText(/isn't a valid query name/)).toBeInTheDocument();
  });
});
