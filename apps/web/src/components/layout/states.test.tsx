import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EmptyState, ErrorState, LoadingState } from "./states";

describe("LoadingState", () => {
  it("renders a status with the default row count", () => {
    render(<LoadingState />);
    expect(screen.getByRole("status", { name: "Loading" }).children).toHaveLength(5);
  });

  it("honours rows and label", () => {
    render(<LoadingState rows={2} label="Fetching" />);
    expect(screen.getByRole("status", { name: "Fetching" }).children).toHaveLength(2);
  });
});

describe("ErrorState", () => {
  it("calls onRetry from the retry button", async () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Boom" onRetry={onRetry} />);
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(screen.getByText("Boom")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("hides the retry button without onRetry", () => {
    render(<ErrorState title="Custom" message="Boom" />);
    expect(screen.getByText("Custom")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("EmptyState", () => {
  it("renders the title alone", () => {
    render(<EmptyState title="Nothing here" />);
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("renders description and action when given", () => {
    render(<EmptyState title="Nothing" description="Add one" action={<button>Add</button>} />);
    expect(screen.getByText("Add one")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
  });
});
