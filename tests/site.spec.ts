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
  await page.getByLabel("List view").click();
  await expect(page.locator(".projects")).toHaveClass(/list/);
  await page.getByRole("link", { name: "Lab", exact: true }).click();
  await page.locator("astro-island:not([ssr])").waitFor();
  await page.getByRole("button", { name: "Warm", exact: true }).click();
  await page.getByText("Pine", { exact: true }).click();
  await page.getByRole("button", { name: "accent", exact: true }).click();
  await expect(page.locator(".inspect")).toContainText("#00624A");
  await page.getByText("Explore project", { exact: false }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "warm");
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
