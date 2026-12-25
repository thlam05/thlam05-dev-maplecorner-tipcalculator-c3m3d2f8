import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Link, usePathname } from "./router";

afterEach(() => {
  window.history.pushState({}, "", "/");
});

function Path() {
  return <p data-testid="path">{usePathname()}</p>;
}

describe("router", () => {
  it("Link renders an anchor with the href", () => {
    render(<Link href="/somewhere">Go</Link>);
    expect(screen.getByRole("link", { name: "Go" })).toHaveAttribute("href", "/somewhere");
  });

  it("usePathname returns the current location", () => {
    window.history.pushState({}, "", "/current");
    render(<Path />);
    expect(screen.getByTestId("path")).toHaveTextContent("/current");
  });
});
