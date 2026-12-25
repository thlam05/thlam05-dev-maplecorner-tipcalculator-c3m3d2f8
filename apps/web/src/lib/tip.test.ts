import { describe, expect, it } from "vitest";
import {
  BILL_ERROR,
  PEOPLE_ERROR,
  calculate,
  formatCents,
  parseBill,
  parsePeople,
} from "./tip";

describe("parseBill", () => {
  it.each([
    ["0.01", 1],
    ["45.50", 4550],
    ["45.5", 4550],
    ["45", 4500],
    ["99999.99", 9999999],
  ])("accepts %s", (input, cents) => {
    expect(parseBill(input)).toEqual({ ok: true, cents });
  });

  it.each(["0.00", "0", "100000.00", "1.234", "-5", "abc", "1,000", "", " 5", "5.", ".5"])(
    "rejects %j",
    (input) => {
      expect(parseBill(input)).toEqual({ ok: false });
    },
  );
});

describe("parsePeople", () => {
  it.each([
    ["1", 1],
    ["4", 4],
    ["20", 20],
  ])("accepts %s", (input, n) => {
    expect(parsePeople(input)).toEqual({ ok: true, n });
  });

  it.each(["0", "21", "1.5", "-1", "abc", "", "100"])("rejects %j", (input) => {
    expect(parsePeople(input)).toEqual({ ok: false });
  });
});

describe("calculate", () => {
  it("matches the acceptance example", () => {
    expect(calculate(10000, 15, 4)).toEqual({
      tipCents: 1500,
      totalCents: 11500,
      perPersonCents: 2875,
    });
  });

  it("rounds a one cent bill half-up", () => {
    expect(calculate(1, 10, 1)).toEqual({ tipCents: 0, totalCents: 1, perPersonCents: 1 });
    expect(calculate(5, 10, 1).tipCents).toBe(1);
    expect(calculate(4, 10, 1).tipCents).toBe(0);
  });

  it("splits 33.33 three ways", () => {
    expect(calculate(3333, 10, 3)).toEqual({
      tipCents: 333,
      totalCents: 3666,
      perPersonCents: 1222,
    });
  });

  it("rounds x.xx5 tips up", () => {
    expect(calculate(1005, 15, 1).tipCents).toBe(151);
    expect(calculate(1010, 15, 1).tipCents).toBe(152);
    expect(calculate(1015, 10, 1).tipCents).toBe(102);
  });

  it("rounds exact per-person halves up", () => {
    expect(calculate(1, 20, 2).perPersonCents).toBe(1);
    expect(calculate(3, 10, 2).perPersonCents).toBe(2);
  });

  it("handles the maximum bill", () => {
    expect(calculate(9999999, 20, 20)).toEqual({
      tipCents: 2000000,
      totalCents: 11999999,
      perPersonCents: 600000,
    });
  });
});

describe("formatCents", () => {
  it.each([
    [0, "0.00"],
    [1, "0.01"],
    [10, "0.10"],
    [2875, "28.75"],
    [9999999, "99999.99"],
    [11999999, "119999.99"],
  ])("formats %d as %s", (cents, text) => {
    expect(formatCents(cents)).toBe(text);
  });
});

describe("messages", () => {
  it("exports the exact copy", () => {
    expect(BILL_ERROR).toBe("Enter a bill amount from 0.01 to 99,999.99, for example 45.50.");
    expect(PEOPLE_ERROR).toBe("Enter a whole number of people from 1 to 20.");
  });
});
