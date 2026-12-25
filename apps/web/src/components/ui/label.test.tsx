import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Input } from "./input";
import { Label } from "./label";

describe("Label", () => {
  it("is associated with an input through htmlFor", async () => {
    render(
      <>
        <Label htmlFor="name">Name</Label>
        <Input id="name" />
      </>,
    );
    const input = screen.getByLabelText("Name");
    expect(input).toBe(screen.getByRole("textbox"));
    await userEvent.click(screen.getByText("Name"));
    expect(input).toHaveFocus();
  });

  it("renders with data-slot and merges className", () => {
    render(
      <Label className="custom" data-testid="l">
        Text
      </Label>,
    );
    const label = screen.getByTestId("l");
    expect(label).toHaveAttribute("data-slot", "label");
    expect(label).toHaveClass("custom", "text-sm");
  });

  it("forwards props", () => {
    render(<Label id="lab">Hi</Label>);
    expect(screen.getByText("Hi")).toHaveAttribute("id", "lab");
  });
});
