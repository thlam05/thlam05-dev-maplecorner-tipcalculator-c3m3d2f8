import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App";

afterEach(() => {
  window.history.pushState({}, "", "/");
});

describe("App", () => {
  it("renders the Tip Calculator heading at /", async () => {
    window.history.pushState({}, "", "/");
    render(<App />);
    expect(await screen.findByRole("heading", { name: "Tip Calculator" })).toBeInTheDocument();
  });

  it("renders the not-found message for an unknown path", async () => {
    window.history.pushState({}, "", "/nope");
    render(<App />);
    expect(await screen.findByText("Page not found.")).toBeInTheDocument();
  });
});
