import { describe, expect, it } from "vitest";
import { HealthSchema } from "./index";

describe("HealthSchema", () => {
  it("accepts a string status", () => {
    expect(HealthSchema.safeParse({ status: "ok" }).success).toBe(true);
  });

  it("rejects a missing status", () => {
    expect(HealthSchema.safeParse({}).success).toBe(false);
  });

  it("rejects a non-string status", () => {
    expect(HealthSchema.safeParse({ status: 1 }).success).toBe(false);
  });
});
