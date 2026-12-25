import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import StartPage from "./StartPage";

const BILL_MESSAGE = "Enter a bill amount from 0.01 to 99,999.99, for example 45.50.";
const PEOPLE_MESSAGE = "Enter a whole number of people from 1 to 20.";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function fill(bill: string, tip: string, people: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Bill amount"), bill);
  await user.click(screen.getByRole("button", { name: tip }));
  await user.type(screen.getByLabelText("Number of people"), people);
  return user;
}

describe("Tip Calculator page", () => {
  it("shows the fields on first load with no tip, results or messages", () => {
    render(<StartPage />);
    expect(screen.getByRole("heading", { name: "Tip Calculator" })).toBeInTheDocument();
    expect(screen.getByLabelText("Bill amount")).toHaveAttribute("inputmode", "decimal");
    expect(screen.getByLabelText("Number of people")).toHaveAttribute("inputmode", "numeric");
    for (const name of ["10%", "15%", "20%"]) {
      expect(screen.getByRole("button", { name })).toHaveAttribute("aria-pressed", "false");
    }
    expect(screen.queryByText("Per person")).not.toBeInTheDocument();
    expect(screen.queryByText(BILL_MESSAGE)).not.toBeInTheDocument();
    expect(screen.queryByText(PEOPLE_MESSAGE)).not.toBeInTheDocument();
  });

  it("shows the bill message after blurring an empty bill field", async () => {
    render(<StartPage />);
    const user = userEvent.setup();
    const input = screen.getByLabelText("Bill amount");
    await user.click(input);
    await user.tab();
    expect(screen.getByText(BILL_MESSAGE)).toBeInTheDocument();
    expect(input).toHaveAccessibleDescription(BILL_MESSAGE);
  });

  it("calculates 100.00 / 15% / 4 people as 15.00, 115.00 and 28.75", async () => {
    render(<StartPage />);
    await fill("100.00", "15%", "4");
    expect(screen.getByText("15.00")).toBeInTheDocument();
    expect(screen.getByText("115.00")).toBeInTheDocument();
    expect(screen.getByText("28.75")).toBeInTheDocument();
  });

  it("updates the results when any input changes", async () => {
    render(<StartPage />);
    const user = await fill("100.00", "15%", "4");
    await user.click(screen.getByRole("button", { name: "20%" }));
    expect(screen.getByText("120.00")).toBeInTheDocument();
    const people = screen.getByLabelText("Number of people");
    await user.clear(people);
    await user.type(people, "2");
    expect(screen.getByText("60.00")).toBeInTheDocument();
    const bill = screen.getByLabelText("Bill amount");
    await user.clear(bill);
    await user.type(bill, "50");
    expect(screen.getByText("10.00")).toBeInTheDocument();
    expect(screen.getByText("30.00")).toBeInTheDocument();
  });

  it("hides results and shows the message when invalid, and clears it when valid", async () => {
    render(<StartPage />);
    const user = await fill("100.00", "15%", "4");
    const people = screen.getByLabelText("Number of people");
    await user.clear(people);
    await user.type(people, "21");
    await user.tab();
    expect(screen.getByText(PEOPLE_MESSAGE)).toBeInTheDocument();
    expect(screen.queryByText("Per person")).not.toBeInTheDocument();
    await user.clear(people);
    await user.type(people, "4");
    expect(screen.queryByText(PEOPLE_MESSAGE)).not.toBeInTheDocument();
    expect(screen.getByText("28.75")).toBeInTheDocument();
  });

  it("can be operated with the keyboard alone", async () => {
    render(<StartPage />);
    const user = userEvent.setup();
    await user.tab();
    expect(screen.getByRole("link", { name: "Tip Calculator" })).toHaveFocus();
    await user.tab();
    expect(screen.getByLabelText("Bill amount")).toHaveFocus();
    await user.keyboard("100");
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "10%" })).toHaveAttribute("aria-pressed", "true");
    await user.tab();
    await user.tab();
    await user.tab();
    await user.keyboard("2");
    expect(screen.getByText("55.00")).toBeInTheDocument();
  });

  it("has no axe violations, with and without messages", async () => {
    const { container } = render(<StartPage />);
    expect((await axe.run(container)).violations).toEqual([]);
    const user = userEvent.setup();
    await user.click(screen.getByLabelText("Bill amount"));
    await user.tab();
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("does not use fetch, localStorage, sessionStorage or cookies", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    const cookie = vi.spyOn(document, "cookie", "set");
    render(<StartPage />);
    await fill("100.00", "15%", "4");
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(setItem).not.toHaveBeenCalled();
    expect(cookie).not.toHaveBeenCalled();
  });

  it("shows the people message on blur, links it to the field and clears it when fixed", async () => {
    render(<StartPage />);
    const user = userEvent.setup();
    const people = screen.getByLabelText("Number of people");
    expect(people).not.toHaveAttribute("aria-describedby");
    expect(people).toHaveAttribute("aria-invalid", "false");
    await user.type(people, "0");
    await user.tab();
    expect(screen.getByText(PEOPLE_MESSAGE)).toBeInTheDocument();
    expect(people).toHaveAttribute("aria-invalid", "true");
    expect(people).toHaveAccessibleDescription(PEOPLE_MESSAGE);
    await user.clear(people);
    await user.type(people, "3");
    expect(screen.queryByText(PEOPLE_MESSAGE)).not.toBeInTheDocument();
    expect(people).toHaveAttribute("aria-invalid", "false");
    expect(people).not.toHaveAttribute("aria-describedby");
  });

  it("clears the bill message once the bill is fixed", async () => {
    render(<StartPage />);
    const user = userEvent.setup();
    const bill = screen.getByLabelText("Bill amount");
    await user.type(bill, "abc");
    await user.tab();
    expect(screen.getByText(BILL_MESSAGE)).toBeInTheDocument();
    expect(bill).toHaveAttribute("aria-invalid", "true");
    await user.clear(bill);
    await user.type(bill, "45.50");
    expect(screen.queryByText(BILL_MESSAGE)).not.toBeInTheDocument();
    expect(bill).toHaveAttribute("aria-invalid", "false");
    expect(bill).not.toHaveAttribute("aria-describedby");
  });

  it("shows no result until bill, people and tip are all valid", async () => {
    render(<StartPage />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Bill amount"), "100");
    expect(screen.queryByText("Per person")).not.toBeInTheDocument();
    await user.type(screen.getByLabelText("Number of people"), "4");
    expect(screen.queryByText("Per person")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "15%" }));
    expect(screen.getByText("Per person")).toBeInTheDocument();
  });

  it("does not show results with a valid tip and people but no bill", async () => {
    render(<StartPage />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "10%" }));
    await user.type(screen.getByLabelText("Number of people"), "2");
    expect(screen.queryByText("Per person")).not.toBeInTheDocument();
  });

  it("switches the tip and moves aria-pressed to the chosen option only", async () => {
    render(<StartPage />);
    const user = await fill("100.00", "10%", "4");
    expect(screen.getByText("10.00")).toBeInTheDocument();
    expect(screen.getByText("27.50")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "10%" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "20%" }));
    expect(screen.getByText("20.00")).toBeInTheDocument();
    expect(screen.getByText("30.00")).toBeInTheDocument();
    expect(screen.queryByText("27.50")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "20%" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "10%" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "15%" })).toHaveAttribute("aria-pressed", "false");
  });

  it("hides the results while the bill is in error, even with a tip and people", async () => {
    render(<StartPage />);
    const user = await fill("100.00", "15%", "4");
    const bill = screen.getByLabelText("Bill amount");
    await user.clear(bill);
    await user.tab();
    expect(screen.getByText(BILL_MESSAGE)).toBeInTheDocument();
    expect(screen.queryByText("Per person")).not.toBeInTheDocument();
  });
});
