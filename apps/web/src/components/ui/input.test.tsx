import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Input } from "./input";

describe("Input", () => {
  it("renders a textbox with its data-slot", () => {
    render(<Input />);
    expect(screen.getByRole("textbox")).toHaveAttribute("data-slot", "input");
  });

  it("accepts typed text and reports changes", async () => {
    const onChange = vi.fn();
    render(<Input onChange={onChange} />);
    const input = screen.getByRole("textbox");
    await userEvent.type(input, "hello");
    expect(input).toHaveValue("hello");
    expect(onChange).toHaveBeenCalledTimes(5);
  });

  it("forwards type, placeholder and aria attributes", () => {
    render(<Input type="email" placeholder="you@example.com" aria-invalid="true" name="email" />);
    const input = screen.getByPlaceholderText("you@example.com");
    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("name", "email");
  });

  it("merges className with the base classes", () => {
    render(<Input className="custom" />);
    expect(screen.getByRole("textbox")).toHaveClass("custom", "rounded-md");
  });

  it("ignores typing when disabled", async () => {
    render(<Input disabled />);
    const input = screen.getByRole("textbox");
    expect(input).toBeDisabled();
    await userEvent.type(input, "nope");
    expect(input).toHaveValue("");
  });
});
