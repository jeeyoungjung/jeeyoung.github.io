import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readdirSync } from "node:fs";
test.beforeEach(async ({ page }) => {
  await page.route("https://player.vimeo.com/**", (r) => r.abort());
});
for (const width of [390, 1440]) {
  test("Static pages at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 880 });
    const issues: string[] = [];
    page.on("pageerror", (e) => issues.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400 && r.url().includes("127.0.0.1"))
        issues.push(r.url());
    });
    for (const f of readdirSync("dist", { recursive: true })
      .map(String)
      .filter((f) => f.endsWith("index.html"))) {
      const path = f.replace(/index.html$/, "") || "./";
      const response = await page.goto(path);
      expect(response?.ok(), path).toBeTruthy();
      await expect(page.locator("h1")).toHaveCount(1);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path,
      ).toBeTruthy();
    }
    expect(issues).toEqual([]);
  });
}
test("Navigation, theme persistence and inspector", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("h1")).toHaveText(
    "I design AI products and build design systems.",
  );
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator('main a[href*="/work/"]')).toHaveCount(8);
  await page.getByLabel("List view").click();
  await expect(page.locator(".projects")).toHaveClass(/list/);
  await page.getByRole("link", { name: "Lab", exact: true }).click();
  await page.locator("astro-island:not([ssr])").waitFor();
  await expect(page.locator("nav .brand svg")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: /Warm|Contrast|Pine|Cobalt/ }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Dark", exact: true }).click();
  await page.getByRole("button", { name: "International Orange" }).click();
  await expect(page.locator(".inspect")).toContainText("#FF4F00");
  await expect(page.locator(".sample .button")).toHaveCSS(
    "background-color",
    "rgb(255, 79, 0)",
  );
  await page.getByText("Square", { exact: true }).click();
  await expect(page.locator(".specimen")).toHaveCSS("border-radius", "0px");
  await page.getByText("View work", { exact: false }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute("data-corners", "square");
  await page.goBack();
  await page.locator("astro-island:not([ssr])").waitFor();
  await page.getByText("Reset", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
test("Project media controls", async ({ page }) => {
  await page.goto("work/grid/");
  const gallery = page.locator(".gallery").first();
  await gallery.locator(".next").click();
  await expect(gallery.locator(".dots button").nth(1)).toHaveAttribute(
    "aria-current",
    "true",
  );
  await gallery.locator("img").nth(1).click();
  await expect(page.locator("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator(".compare input").press("ArrowRight");
  await expect(page.locator(".compare input")).toHaveValue("51");
});
test("Accessibility checks", async ({ page }) => {
  for (const path of ["./", "lab/", "work/vision/", "writing/", "about/"]) {
    await page.goto(path);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect
      .soft(
        result.violations.map((v) => [v.id, v.nodes[0].target]),
        path,
      )
      .toEqual([]);
  }
});
test("Narrow navigation and retired settings", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.addInitScript(() =>
    localStorage.setItem(
      "jds-v1",
      JSON.stringify({ theme: "warm", accent: "green" }),
    ),
  );
  await page.goto("lab/");
  await page.locator("astro-island:not([ssr])").waitFor();
  await expect(
    page.getByRole("button", { name: "Light", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByText("Large", { exact: true }).click();
  await page.getByText("Loose", { exact: true }).click();
  for (const link of await page.locator("nav .navlink").all()) {
    expect(await link.evaluate((el) => el.clientHeight)).toBeLessThanOrEqual(
      44,
    );
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await page.getByRole("button", { name: "Dark", exact: true }).click();
  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(scan.violations.map((v) => v.id)).toEqual([]);
});
