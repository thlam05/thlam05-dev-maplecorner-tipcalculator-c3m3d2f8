import { describe, expect, it } from "vitest";
import { navigation, site } from "./site";

describe("site config", () => {
  it("exports the Tip Calculator name", () => {
    expect(site.name).toBe("Tip Calculator");
  });

  it("has a home navigation entry", () => {
    expect(navigation[0]).toMatchObject({ title: "Home", href: "/" });
  });
});
