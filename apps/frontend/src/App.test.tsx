import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { FullScreenLoading } from "@/components/ui-states/full-screen-loading";

beforeAll(() => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

afterEach(() => {
  cleanup();
});

describe("App", () => {
  it("shows loading and then renders the backend greeting", async () => {
    let resolveRequest!: (value: { message: string }) => void;

    const loadGreeting = vi.fn(
      () =>
        new Promise<{ message: string }>((resolve) => {
          resolveRequest = resolve;
        }),
    );

    render(<App loadGreeting={loadGreeting} />);

    expect(screen.getByText("Contacting backend")).toBeInTheDocument();

    resolveRequest({ message: "Hello, Cutaway." });

    expect(await screen.findByText("Connected to backend")).toBeInTheDocument();

    expect(screen.getByText("Hello, Cutaway.")).toBeInTheDocument();
  });

  it("shows an error state and retries when requested", async () => {
    const user = userEvent.setup();

    const loadGreeting = vi
      .fn<() => Promise<{ message: string }>>()
      .mockRejectedValueOnce(new Error("Backend offline"))
      .mockResolvedValueOnce({ message: "Hello, Cutaway." });

    render(<App loadGreeting={loadGreeting} />);

    expect(
      await screen.findByText("Backend connection failed"),
    ).toBeInTheDocument();

    expect(screen.getByText("Backend offline")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("Connected to backend")).toBeInTheDocument();

    expect(loadGreeting).toHaveBeenCalledTimes(2);
  });

  it("renders FullScreenLoading with an accessible status label", () => {
    render(<FullScreenLoading label="Loading Cutaway" />);

    expect(
      screen.getByRole("status", { name: "Loading Cutaway" }),
    ).toBeInTheDocument();
  });
});
