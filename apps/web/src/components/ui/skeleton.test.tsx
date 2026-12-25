import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Skeleton } from "./skeleton";

describe("Skeleton", () => {
  it("renders a pulsing placeholder with its data-slot", () => {
    render(<Skeleton data-testid="s" />);
    const el = screen.getByTestId("s");
    expect(el).toHaveAttribute("data-slot", "skeleton");
    expect(el).toHaveClass("animate-pulse", "bg-accent");
  });

  it("merges className and forwards props", () => {
    render(<Skeleton className="h-4 w-10" aria-hidden="true" data-testid="s" />);
    const el = screen.getByTestId("s");
    expect(el).toHaveClass("h-4", "w-10", "animate-pulse");
    expect(el).toHaveAttribute("aria-hidden", "true");
  });
});
