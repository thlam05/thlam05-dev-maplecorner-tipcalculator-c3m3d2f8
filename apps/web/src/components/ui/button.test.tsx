import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./button";

describe("Button", () => {
  it("renders its label and fires onClick", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);

    const btn = screen.getByRole("button", { name: "Save" });
    expect(btn).toBeInTheDocument();

    await userEvent.click(btn);
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe("Button variants and props", () => {
  it("applies variant and size data attributes with defaults", () => {
    render(<Button>Default</Button>);
    const btn = screen.getByRole("button", { name: "Default" });
    expect(btn).toHaveAttribute("data-slot", "button");
    expect(btn).toHaveAttribute("data-variant", "default");
    expect(btn).toHaveAttribute("data-size", "default");
  });

  it("applies the requested variant and size", () => {
    render(
      <Button variant="destructive" size="lg">
        Delete
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Delete" });
    expect(btn).toHaveAttribute("data-variant", "destructive");
    expect(btn).toHaveAttribute("data-size", "lg");
    expect(btn).toHaveClass("bg-destructive", "h-10");
  });

  it("merges a custom className with the variant classes", () => {
    render(<Button className="extra-class">Merge</Button>);
    expect(screen.getByRole("button", { name: "Merge" })).toHaveClass("extra-class", "bg-primary");
  });

  it("does not fire onClick when disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Off
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Off" });
    expect(btn).toBeDisabled();
    await userEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("forwards aria attributes and other props", () => {
    render(
      <Button aria-label="Close dialog" aria-invalid="true" type="submit" data-testid="b">
        x
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Close dialog" });
    expect(btn).toHaveAttribute("aria-invalid", "true");
    expect(btn).toHaveAttribute("type", "submit");
    expect(btn).toHaveAttribute("data-testid", "b");
  });

  it("renders the child element instead of a button with asChild", () => {
    render(
      <Button asChild variant="link">
        <a href="/home">Home</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Home" });
    expect(link).toHaveAttribute("href", "/home");
    expect(link).toHaveAttribute("data-slot", "button");
    expect(link).toHaveAttribute("data-variant", "link");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
