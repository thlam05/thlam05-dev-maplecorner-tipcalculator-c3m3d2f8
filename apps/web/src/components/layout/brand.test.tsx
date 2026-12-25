import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Brand } from "./brand";

describe("Brand", () => {
  it("links to / and shows the site name", () => {
    render(<Brand className="extra" />);
    const link = screen.getByRole("link", { name: "Tip Calculator" });
    expect(link).toHaveAttribute("href", "/");
    expect(link).toHaveClass("extra");
  });
});
