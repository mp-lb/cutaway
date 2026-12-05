import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { FullScreenLoading } from "./full-screen-loading";

beforeAll(() => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
});

afterEach(() => {
  cleanup();
});

describe("FullScreenLoading", () => {
  it("has an accessible status label", () => {
    render(<FullScreenLoading label="Loading Cutaway" />);

    expect(
      screen.getByRole("status", { name: "Loading Cutaway" }),
    ).toBeInTheDocument();
  });
});
