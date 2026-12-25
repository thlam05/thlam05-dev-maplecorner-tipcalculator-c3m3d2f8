import { act, render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "./sonner";

beforeAll(() => {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
    onchange: null,
  }));
});

describe("Toaster", () => {
  it("shows a toast after toast() is called", async () => {
    render(
      <ThemeProvider defaultTheme="light" storageKey="sonner-test-show">
        <Toaster />
      </ThemeProvider>,
    );
    act(() => {
      toast("Saved successfully");
    });
    expect(await screen.findByText("Saved successfully")).toBeInTheDocument();
  });

  it("takes its theme from the ThemeProvider", async () => {
    render(
      <ThemeProvider defaultTheme="dark" storageKey="sonner-test-theme">
        <Toaster />
      </ThemeProvider>,
    );
    act(() => {
      toast.success("Dark toast");
    });
    await screen.findByText("Dark toast");
    const list = document.querySelector("[data-sonner-toaster]");
    expect(list).toHaveAttribute("data-sonner-theme", "dark");
    expect(list).toHaveClass("toaster", "group");
  });

  it("renders the custom icons for each toast type", async () => {
    render(
      <ThemeProvider defaultTheme="light" storageKey="sonner-test-icons">
        <Toaster />
      </ThemeProvider>,
    );
    act(() => {
      toast.info("info");
      toast.warning("warning");
      toast.error("error");
      toast.loading("loading");
    });
    await screen.findByText("loading");
    expect(document.querySelectorAll("[data-sonner-toast] svg").length).toBeGreaterThanOrEqual(4);
  });
});
