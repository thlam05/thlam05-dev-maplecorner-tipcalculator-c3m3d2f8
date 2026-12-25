import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "./empty";

describe("Empty", () => {
  it("renders all parts with their data-slot", () => {
    render(
      <Empty>
        <EmptyHeader>
          <EmptyMedia>M</EmptyMedia>
          <EmptyTitle>Nothing here</EmptyTitle>
          <EmptyDescription>Add something</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>Body</EmptyContent>
      </Empty>,
    );
    expect(screen.getByText("Nothing here")).toHaveAttribute("data-slot", "empty-title");
    expect(screen.getByText("Add something")).toHaveAttribute("data-slot", "empty-description");
    expect(screen.getByText("Body")).toHaveAttribute("data-slot", "empty-content");
    expect(screen.getByText("M")).toHaveAttribute("data-slot", "empty-icon");
    expect(screen.getByText("Nothing here").parentElement).toHaveAttribute(
      "data-slot",
      "empty-header",
    );
    expect(screen.getByText("Body").parentElement).toHaveAttribute("data-slot", "empty");
  });

  it("defaults EmptyMedia to the default variant", () => {
    render(<EmptyMedia data-testid="m" />);
    const media = screen.getByTestId("m");
    expect(media).toHaveAttribute("data-variant", "default");
    expect(media).toHaveClass("bg-transparent");
  });

  it("applies the icon variant", () => {
    render(<EmptyMedia variant="icon" data-testid="m" />);
    const media = screen.getByTestId("m");
    expect(media).toHaveAttribute("data-variant", "icon");
    expect(media).toHaveClass("bg-muted", "size-10");
  });

  it("merges className and forwards props", () => {
    render(
      <Empty className="e0" data-testid="empty" aria-label="No data">
        <EmptyHeader className="e1" data-testid="header" />
        <EmptyMedia className="e2" data-testid="media" />
        <EmptyTitle className="e3" data-testid="title" />
        <EmptyDescription className="e4" data-testid="desc" />
        <EmptyContent className="e5" data-testid="content" />
      </Empty>,
    );
    expect(screen.getByTestId("empty")).toHaveClass("e0", "text-center");
    expect(screen.getByTestId("empty")).toHaveAttribute("aria-label", "No data");
    expect(screen.getByTestId("header")).toHaveClass("e1", "flex");
    expect(screen.getByTestId("media")).toHaveClass("e2", "mb-2");
    expect(screen.getByTestId("title")).toHaveClass("e3", "text-lg");
    expect(screen.getByTestId("desc")).toHaveClass("e4", "text-muted-foreground");
    expect(screen.getByTestId("content")).toHaveClass("e5", "flex");
  });
});
