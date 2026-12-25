import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card";

describe("Card", () => {
  it("renders every part with its data-slot", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Title</CardTitle>
          <CardDescription>Description</CardDescription>
          <CardAction>Action</CardAction>
        </CardHeader>
        <CardContent>Content</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>,
    );
    expect(screen.getByText("Title")).toHaveAttribute("data-slot", "card-title");
    expect(screen.getByText("Description")).toHaveAttribute("data-slot", "card-description");
    expect(screen.getByText("Action")).toHaveAttribute("data-slot", "card-action");
    expect(screen.getByText("Content")).toHaveAttribute("data-slot", "card-content");
    expect(screen.getByText("Footer")).toHaveAttribute("data-slot", "card-footer");
    expect(screen.getByText("Title").parentElement).toHaveAttribute("data-slot", "card-header");
    expect(screen.getByText("Content").parentElement).toHaveAttribute("data-slot", "card");
  });

  it("merges className on every part and forwards props", () => {
    render(
      <Card className="c0" data-testid="card" aria-label="Summary">
        <CardHeader className="c1" data-testid="header" />
        <CardTitle className="c2" data-testid="title" />
        <CardDescription className="c3" data-testid="desc" />
        <CardAction className="c4" data-testid="action" />
        <CardContent className="c5" data-testid="content" />
        <CardFooter className="c6" data-testid="footer" />
      </Card>,
    );
    expect(screen.getByTestId("card")).toHaveClass("c0", "rounded-xl");
    expect(screen.getByTestId("card")).toHaveAttribute("aria-label", "Summary");
    expect(screen.getByTestId("header")).toHaveClass("c1", "grid");
    expect(screen.getByTestId("title")).toHaveClass("c2", "font-semibold");
    expect(screen.getByTestId("desc")).toHaveClass("c3", "text-muted-foreground");
    expect(screen.getByTestId("action")).toHaveClass("c4", "col-start-2");
    expect(screen.getByTestId("content")).toHaveClass("c5", "px-6");
    expect(screen.getByTestId("footer")).toHaveClass("c6", "flex");
  });
});
