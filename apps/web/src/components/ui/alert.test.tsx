import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Alert, AlertDescription, AlertTitle } from "./alert";

describe("Alert", () => {
  it("renders title and description inside an alert role", () => {
    render(
      <Alert>
        <AlertTitle>Heads up</AlertTitle>
        <AlertDescription>Something happened</AlertDescription>
      </Alert>,
    );
    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("data-slot", "alert");
    expect(alert).toHaveTextContent("Heads up");
    expect(screen.getByText("Heads up")).toHaveAttribute("data-slot", "alert-title");
    expect(screen.getByText("Something happened")).toHaveAttribute(
      "data-slot",
      "alert-description",
    );
  });

  it("uses the default variant unless told otherwise", () => {
    render(<Alert>Plain</Alert>);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveClass("bg-card", "text-card-foreground");
    expect(alert).not.toHaveClass("text-destructive");
  });

  it("applies the destructive variant", () => {
    render(<Alert variant="destructive">Broken</Alert>);
    expect(screen.getByRole("alert")).toHaveClass("text-destructive");
  });

  it("merges className and forwards props on every part", () => {
    render(
      <Alert className="my-alert" aria-live="assertive" id="a1">
        <AlertTitle className="my-title" data-testid="t">
          T
        </AlertTitle>
        <AlertDescription className="my-desc" data-testid="d">
          D
        </AlertDescription>
      </Alert>,
    );
    const alert = screen.getByRole("alert");
    expect(alert).toHaveClass("my-alert", "rounded-lg");
    expect(alert).toHaveAttribute("aria-live", "assertive");
    expect(alert).toHaveAttribute("id", "a1");
    expect(screen.getByTestId("t")).toHaveClass("my-title", "font-medium");
    expect(screen.getByTestId("d")).toHaveClass("my-desc", "text-muted-foreground");
  });
});
