import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CenteredLayout } from "./centered-layout";

describe("CenteredLayout", () => {
  it("shows the brand link and children in a narrow column", () => {
    render(
      <CenteredLayout>
        <p>Body</p>
      </CenteredLayout>,
    );
    expect(screen.getByRole("link", { name: "Tip Calculator" })).toHaveAttribute("href", "/");
    expect(screen.getByText("Body").parentElement).toHaveClass("max-w-sm");
  });

  it("uses a wider column with wide", () => {
    render(
      <CenteredLayout wide>
        <p>Body</p>
      </CenteredLayout>,
    );
    const column = screen.getByText("Body").parentElement;
    expect(column).toHaveClass("max-w-xl");
    expect(column).not.toHaveClass("max-w-sm");
  });
});
