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
  it("runs a saved query and shows it as SQL", async () => {
    const user = userEvent.setup();

    render(<Harness name="available_cakes" />);

    expect(screen.getByText("9 rows")).toBeInTheDocument();
    await user.click(screen.getByLabelText("Show as SQL"));
    expect(screen.getByText(/LEFT JOIN flavours/)).toHaveTextContent(
      "WHERE cakes.slices_left > 0;",
    );
  });

  it("drops filters on a table when its join is removed", async () => {
    const user = userEvent.setup();

    render(<Harness name="cakes_by_flavour" />);
    expect(screen.getByText("Try with")).toBeInTheDocument();
    await user.click(screen.getByLabelText("Remove join flavours"));

    expect(screen.getAllByLabelText("Remove filter")).toHaveLength(1);
    expect(screen.queryByText("Try with")).not.toBeInTheDocument();
    expect(screen.getByText("9 rows")).toBeInTheDocument();
    await user.click(screen.getByLabelText("Show as SQL"));
    expect(screen.getByText(/SELECT \*/)).toHaveTextContent(
      "SELECT * FROM cakes WHERE cakes.slices_left > 0;",
    );
  });

  it("refuses an invalid query name", async () => {
    const user = userEvent.setup();

    render(<Harness name="available_cakes" />);

    const name = screen.getByLabelText("Query name");

    await user.clear(name);
    await user.type(name, "Bad Name{Enter}");

    expect(screen.getByText(/isn't a valid query name/)).toBeInTheDocument();
  });
});
