import { expect, test, type Page } from "@playwright/test";

const BILL_MESSAGE = "Enter a bill amount from 0.01 to 99,999.99, for example 45.50.";
const PEOPLE_MESSAGE = "Enter a whole number of people from 1 to 20.";

const bill = (page: Page) => page.getByLabel("Bill amount");
const people = (page: Page) => page.getByLabel("Number of people");
const resultTerms = (page: Page) => page.getByRole("term");

async function fillValid(page: Page, tip = "15%", count = "4") {
  await bill(page).fill("100.00");
  await page.getByRole("button", { name: tip }).click();
  await people(page).fill(count);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test.describe("bill validation", () => {
  for (const value of ["", "abc", "0", "-5", "100000", "1.234"]) {
    test(`shows the bill message for ${JSON.stringify(value)} and hides results`, async ({ page }) => {
      await fillValid(page);
      await bill(page).fill(value);
      await bill(page).blur();

      await expect(page.getByText(BILL_MESSAGE)).toBeVisible();
      await expect(bill(page)).toHaveAttribute("aria-invalid", "true");
      await expect(resultTerms(page)).toHaveCount(0);
    });
  }
});

test.describe("tip choice", () => {
  test("no tip is chosen at load and results stay hidden", async ({ page }) => {
    for (const pct of ["10%", "15%", "20%"]) {
      await expect(page.getByRole("button", { name: pct })).toHaveAttribute("aria-pressed", "false");
    }
    await bill(page).fill("100.00");
    await people(page).fill("4");
    await expect(resultTerms(page)).toHaveCount(0);
  });

  test("choosing a tip marks only that option", async ({ page }) => {
    await page.getByRole("button", { name: "20%" }).click();
    await expect(page.getByRole("button", { name: "20%" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: "10%" })).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByRole("button", { name: "15%" })).toHaveAttribute("aria-pressed", "false");
  });
});

test.describe("calculation", () => {
  test("acceptance example 100.00 / 15% / 4 people", async ({ page }) => {
    await fillValid(page);

    await expect(resultTerms(page)).toHaveCount(3);
    await expect(page.getByText("$15.00")).toBeVisible();
    await expect(page.getByText("$115.00")).toBeVisible();
    await expect(page.getByText("$28.75")).toBeVisible();
  });

  test("results update live when an input changes", async ({ page }) => {
    await fillValid(page);
    await expect(page.getByText("$28.75")).toBeVisible();

    await page.getByRole("button", { name: "20%" }).click();
    await expect(page.getByText("$20.00")).toBeVisible();
    await expect(page.getByText("$120.00")).toBeVisible();
    await expect(page.getByText("$30.00")).toBeVisible();

    await people(page).fill("2");
    await expect(page.getByText("$60.00")).toBeVisible();
  });

  for (const value of ["0", "21", ""]) {
    test(`rejects ${JSON.stringify(value)} people with the people message`, async ({ page }) => {
      await fillValid(page);
      await people(page).fill(value);
      await people(page).blur();

      await expect(page.getByText(PEOPLE_MESSAGE)).toBeVisible();
      await expect(resultTerms(page)).toHaveCount(0);
    });
  }

  for (const value of ["1", "20"]) {
    test(`accepts ${value} people`, async ({ page }) => {
      await fillValid(page, "15%", value);
      await expect(page.getByText(PEOPLE_MESSAGE)).toHaveCount(0);
      await expect(resultTerms(page)).toHaveCount(3);
    });
  }
});

test.describe("page hygiene", () => {
  test("fits a 360px viewport without horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await fillValid(page);
    await expect(page.getByText("$28.75")).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("makes no requests to other origins", async ({ page }) => {
    const foreign: string[] = [];
    const origin = new URL(page.url()).origin;
    page.on("request", (request) => {
      const url = request.url();
      if (url.startsWith("data:") || url.startsWith("blob:")) return;
      if (new URL(url).origin !== origin) foreign.push(url);
    });

    await page.reload();
    await fillValid(page);
    await expect(page.getByText("$28.75")).toBeVisible();

    expect(foreign).toEqual([]);
  });

  test("sets no cookies and stores nothing", async ({ page, context }) => {
    await fillValid(page);
    await expect(page.getByText("$28.75")).toBeVisible();

    expect(await context.cookies()).toEqual([]);
    const storage = await page.evaluate(() => ({
      local: window.localStorage.length,
      session: window.sessionStorage.length,
    }));
    expect(storage).toEqual({ local: 0, session: 0 });
  });

  test("reload clears the inputs", async ({ page }) => {
    await fillValid(page);
    await page.reload();

    await expect(bill(page)).toHaveValue("");
    await expect(people(page)).toHaveValue("");
    await expect(page.getByRole("button", { name: "15%" })).toHaveAttribute("aria-pressed", "false");
    await expect(resultTerms(page)).toHaveCount(0);
  });
});

test.describe("messages and results", () => {
  test("bill message appears on blur and clears when the bill is fixed", async ({ page }) => {
    await bill(page).fill("abc");
    await bill(page).blur();
    await expect(page.getByText(BILL_MESSAGE)).toBeVisible();

    await bill(page).fill("45.50");
    await expect(page.getByText(BILL_MESSAGE)).toHaveCount(0);
    await expect(bill(page)).toHaveAttribute("aria-invalid", "false");
  });

  test("people message appears on blur and clears when the count is fixed", async ({ page }) => {
    await people(page).fill("0");
    await people(page).blur();
    await expect(page.getByText(PEOPLE_MESSAGE)).toBeVisible();

    await people(page).fill("3");
    await expect(page.getByText(PEOPLE_MESSAGE)).toHaveCount(0);
  });

  test("switching the tip changes every result", async ({ page }) => {
    await fillValid(page, "10%", "4");
    await expect(page.getByText("$10.00", { exact: true })).toBeVisible();
    await expect(page.getByText("$110.00", { exact: true })).toBeVisible();
    await expect(page.getByText("$27.50", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "20%" }).click();
    await expect(page.getByText("$20.00", { exact: true })).toBeVisible();
    await expect(page.getByText("$120.00", { exact: true })).toBeVisible();
    await expect(page.getByText("$30.00", { exact: true })).toBeVisible();
    await expect(page.getByText("$27.50", { exact: true })).toHaveCount(0);
  });
});

test.describe("routing and API", () => {
  test("an unknown route shows the not-found page", async ({ page }) => {
    await page.goto("/no-such-page");
    await expect(page.getByText("Page not found.")).toBeVisible();
    await expect(page.getByLabel("Bill amount")).toHaveCount(0);
  });

  test("the health endpoint reports ok", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(response.ok()).toBe(true);
    expect(await response.json()).toEqual({ status: "ok" });
  });
});
