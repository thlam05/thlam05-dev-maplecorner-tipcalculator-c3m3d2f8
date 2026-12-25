import { screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.resetModules();
  window.history.pushState({}, "", "/");
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation(() => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("main", () => {
  it("mounts into #root and renders the heading", async () => {
    document.body.innerHTML = '<div id="root"></div>';
    await import("./main");
    const heading = await screen.findByRole("heading", { name: "Tip Calculator" });
    expect(document.getElementById("root")).toContainElement(heading);
  });

  it("throws when there is no root element", async () => {
    document.body.innerHTML = "";
    await expect(import("./main")).rejects.toThrow("Root element not found");
  });
});
