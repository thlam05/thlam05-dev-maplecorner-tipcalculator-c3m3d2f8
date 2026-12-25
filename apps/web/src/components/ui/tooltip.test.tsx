import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

beforeAll(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

function Sample({ className }: { className?: string }) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>Hover me</TooltipTrigger>
        <TooltipContent className={className}>Helpful hint</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

describe("Tooltip", () => {
  it("is hidden until the trigger is hovered", async () => {
    render(<Sample />);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    await userEvent.hover(screen.getByRole("button", { name: "Hover me" }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Helpful hint");
  });

  it("shows on keyboard focus", async () => {
    render(<Sample />);
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Hover me" })).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Helpful hint");
  });

  it("marks the trigger and content with data-slot and merges className", async () => {
    render(<Sample className="custom-tip" />);
    const trigger = screen.getByRole("button", { name: "Hover me" });
    expect(trigger).toHaveAttribute("data-slot", "tooltip-trigger");
    await userEvent.hover(trigger);
    await screen.findByRole("tooltip");
    const content = document.querySelector("[data-slot='tooltip-content']");
    expect(content).toHaveClass("custom-tip", "bg-foreground");
    expect(trigger).toHaveAttribute("aria-describedby");
  });
});
