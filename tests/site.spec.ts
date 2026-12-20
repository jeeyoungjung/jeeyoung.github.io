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
      const dividers = await page
        .locator(
          ".heading, .entry, .project, .facts, .case details, .tabs, .token-row, .scale, .panel section, .ratio",
        )
        .evaluateAll((items) =>
          items
            .filter((item) => {
              const style = getComputedStyle(item);
              return (
                style.borderTopWidth !== "0px" ||
                style.borderBottomWidth !== "0px"
              );
            })
            .map((item) => item.className),
        );
      expect(dividers, path).toEqual([]);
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
    "As AI reshapes interfaces, what should design systems keep consistent?",
  );
  await expect(page.locator(".hero h1")).toHaveCSS("font-weight", "450");
  await expect(page.locator("#work h2")).toHaveCSS("font-weight", "500");
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(
    page.locator(':is(#work, .more-work) a[href*="/work/"]'),
  ).toHaveCount(8);
  await page.locator(".hero a").click();
  await expect(page.locator(".article")).toContainText("November 2025");
  await expect(page.locator(".article")).toContainText(
    "promoted to Principal Designer",
  );
  await page.goBack();
  await page.locator('a[href$="/work/grid/"]').first().click();
  await expect(
    page.locator(".case").getByText("70% fewer P3/P4 bug tickets"),
  ).toBeVisible();
  await page.goBack();
  await page.getByLabel("List view").click();
  await expect(page.locator(".projects")).toHaveClass(/list/);
  await page.getByRole("link", { name: "Settings", exact: true }).click();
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
  await expect(page.locator("#work")).toBeInViewport();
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
  for (const path of [
    "./",
    "lab/",
    "settings/",
    "work/vision/",
    "writing/",
    "about/",
  ]) {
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
  await page.goto("settings/");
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
test("Settings panels, keyboard controls and shared media", async ({
  page,
}) => {
  await page.goto("settings/#tokens");
  const tab = (name: string) => page.getByRole("tab", { name, exact: true });
  await expect(tab("Tokens")).toHaveAttribute("aria-selected", "true");
  const search = page.getByRole("searchbox", { name: "Search tokens" });
  await search.fill("--button-bg");
  await expect(page.locator(".token-row")).toHaveCount(1);
  await expect(page.locator(".token-row")).toContainText("var(--action)");
  await tab("Tokens").press("ArrowRight");
  await expect(tab("Themes")).toBeFocused();
  await page.getByRole("button", { name: "Apply dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await tab("Components").click();
  await page.getByRole("button", { name: "Change theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.keyboard.press("Escape");
  await expect(page.locator("#tip")).toBeHidden();
  await page.locator("#filters select").selectOption("List");
  await expect(page.locator("#results")).toHaveClass(/list/);
  await page.locator("#filters input[type=search]").fill("webex");
  await expect(page.locator("#results .project:visible")).toHaveCount(1);
  await page.getByRole("checkbox", { name: "C3 AI only" }).check();
  await expect(page.locator("#matches")).toContainText("No matches");
  await page.locator("#viewer-demo").press("Enter");
  await expect(page.locator("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#viewer-demo")).toBeFocused();
  await tab("Components").press("End");
  await expect(tab("Accessibility")).toBeFocused();
  await expect(page.locator(".reference:visible .ratio")).toHaveCount(10);
  await expect(page.locator(".reference:visible")).not.toContainText("Review");
});
test("Settings panels at narrow width", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("settings/");
  await page.locator("astro-island:not([ssr])").waitFor();
  await page.getByText("Large", { exact: true }).click();
  await page.getByText("Loose", { exact: true }).click();
  for (const tab of await page.getByRole("tab").all()) {
    await tab.click();
    const name = await tab.innerText();
    expect
      .soft(
        await page.evaluate(() => document.documentElement.scrollWidth),
        name,
      )
      .toBe(320);
    const scan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect
      .soft(
        scan.violations.map((v) => [v.id, v.nodes[0].target]),
        name,
      )
      .toEqual([]);
  }
});
for (const width of [320, 1440]) {
  test(
    "Header stays aligned through page transitions at " + width,
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.setViewportSize({ width, height: 840 });
      await page.goto("work/grid/");
      await expect(page.locator(".project-name")).toHaveText(
        "Grid layout system",
      );
      const nav = page.locator("header nav");
      const positions = async () => {
        await page.evaluate(() => document.fonts.ready);
        return nav.locator("a, button").evaluateAll((links) =>
          links.map((el) => {
            const { x, y, width, height } = el.getBoundingClientRect();
            return [x, y, width, height];
          }),
        );
      };
      const baseline = await positions();
      const originalNav = await nav.elementHandle();
      await nav.locator("#theme").click();
      for (const name of ["Lab", "Writing", "About", "Settings", "Work"]) {
        await nav.getByRole("link", { name, exact: true }).click();
        await expect(nav.locator("[aria-current]")).toHaveText(name);
        await expect(nav.locator("[aria-current]")).toHaveCSS(
          "font-weight",
          "560",
        );
        await expect(
          nav.locator(".navlink:not([aria-current])").first(),
        ).toHaveCSS("font-weight", "400");
        expect(await positions(), name).toEqual(baseline);
        expect(
          await originalNav!.evaluate(
            (el) => el === document.querySelector("header nav"),
          ),
        ).toBe(true);
        await expect(page.locator("html")).toHaveAttribute(
          "data-theme",
          "dark",
        );
      }
    },
  );
}

test("Project titles match the original Framer headings throughout the portfolio", async ({
  page,
}) => {
  const originals = {
    vision: "AI Vision",
    webex: "New Cisco Webex brand",
    agent: "C3 AI Agent",
    accessibility: "Accessible color palettes for data visualization",
    grid: "Grid layout system",
    documentation: "Design system website",
    mineral: "CA Technologies (Broadcom): Mineral UI",
    uwp: "Microsoft: Universal Windows Platform (UWP)",
  };
  await page.goto("./");
  for (const [id, title] of Object.entries(originals)) {
    await expect(
      page.locator(`:is(#work,.more-work) a[href$="/work/${id}/"]`),
    ).toContainText(title);
  }
  for (const [id, title] of Object.entries(originals)) {
    await page.goto("work/" + id + "/");
    await expect(page.locator(".project-name")).toHaveText(title);
    const headline = await page.locator("h1").innerText();
    expect(headline).not.toBe(title);
    expect(await page.title()).toContain(headline);
    const next = page.locator(".case .entry");
    const slug = (await next.getAttribute("href"))!
      .split("/")
      .at(-2) as keyof typeof originals;
    await expect(next.locator("h2")).toHaveText(originals[slug]);
  }
});

test("Primary navigation spans the viewport and supports touch", async ({
  browser,
}) => {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
    baseURL: test.info().project.use.baseURL,
  });
  try {
    await page.goto("work/vision/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1920, 768, 621, 620, 390, 320]) {
      await page.setViewportSize({ width, height: 840 });
      expect(
        await nav.evaluate(
          (n) => n.clientWidth === document.documentElement.clientWidth,
        ),
      ).toBeTruthy();
      const boxes = await nav
        .locator("a,button")
        .evaluateAll((items) =>
          items.map((el) => el.getBoundingClientRect().toJSON()),
        );
      for (const box of boxes) {
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.right).toBeLessThanOrEqual(width);
      }
      if (width <= 620)
        expect(boxes[1].top).toBeGreaterThanOrEqual(boxes[0].bottom);
    }
    await nav.getByRole("button").tap();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await nav.getByRole("link", { name: "Writing" }).tap();
    await expect(page.locator("h1")).toHaveText("Writing");
    await nav.getByRole("link", { name: "Work" }).tap();
    await expect(page.locator("#work")).toBeInViewport();
    expect(
      await page
        .locator("#work")
        .evaluate(
          (el) =>
            el.getBoundingClientRect().top >=
            document.querySelector("header")!.getBoundingClientRect().bottom,
        ),
    ).toBeTruthy();
  } finally {
    await page.close();
  }
});

test("Settings defaults to Light and keeps old panel links", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.addInitScript(() =>
    localStorage.setItem("jds-v1", JSON.stringify({ theme: "dark" })),
  );
  await page.goto("lab/?from=bookmark#foundations");
  await expect(page).toHaveURL(/\/settings\/\?from=bookmark#foundations$/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("tab", { name: "Foundations" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.locator(".glyph svg")).toHaveCount(5);
  await page.locator("#theme").click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("tab", { name: "Overview" }).click();
  await page.locator(".reset").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("Settings includes working portfolio examples", async ({ page }) => {
  await page.goto("settings/#components");
  await expect(page.locator("#component-index option")).toHaveCount(20);
  await page.locator("#component-index").selectOption({ label: "Gallery" });
  await page.locator(".gallery .next").click();
  await expect(page.locator(".gallery .dots button").last()).toHaveAttribute(
    "aria-current",
    "true",
  );
  await page.locator(".compare input").press("ArrowRight");
  await expect(page.locator(".compare input")).toHaveValue("51");
  await page.getByLabel("List view").click();
  await expect(page.locator("#results")).toHaveClass(/list/);
  await expect(page.locator(".demo iframe")).not.toHaveAttribute("src", /.+/);
  await page.locator("#load-video").click();
  await expect(page.locator(".demo iframe")).toHaveAttribute("src", /vimeo/);
  await page.locator(".demo .case .entry").click();
  await expect(page.locator(".project-name")).toHaveText(
    "New Cisco Webex brand",
  );
  await page.locator("nav").getByText("Settings").click();
  await page.getByRole("tab", { name: "Components" }).click();
  await expect(page.locator("#component-index option")).toHaveCount(20);
});

test("Lab previews and links to individual artifacts", async ({ page }) => {
  await page.goto("./");
  const lab = page.locator("nav").getByText("Lab", { exact: true });
  await lab.click();
  await expect(page.locator("h1")).toHaveText("Lab");
  await expect(page.locator("footer")).not.toContainText("Jeeyoung Jung");
  await expect(page.locator("footer .foot")).toHaveCSS(
    "border-top-width",
    "0px",
  );
  expect(
    await lab.evaluate(
      (el) => getComputedStyle(el.closest("a")!, "::after").content,
    ),
  ).toBe("none");
  await page.getByRole("slider").press("ArrowRight");
  await expect(page.getByRole("slider")).toHaveValue("51");
  await page.getByLabel("Next slide").click();
  await expect(page.getByLabel("Slide 2")).toHaveAttribute(
    "aria-current",
    "true",
  );
  const links = page.locator(".lab a.project");
  await expect(links).toHaveCount(4);
  for (const link of await links.all()) {
    const href = await link.getAttribute("href");
    await link.click();
    await expect(page.locator("#" + href!.split("#")[1])).toBeInViewport();
    await lab.click();
    await expect(page.locator("h1")).toHaveText("Lab");
  }
});

test("Inter is the primary font across the portfolio and Settings", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.locator('link[rel="preload"][as="font"]')).toHaveAttribute(
    "href",
    /inter-latin-wght-normal.*\.woff2$/,
  );
  expect(
    await page.evaluate(
      async () =>
        (await document.fonts.load('500 64px "Inter Variable"')).length,
    ),
  ).toBeGreaterThan(0);
  for (const selector of ["body", "nav .brand", ".hero h1", "nav button"]) {
    await expect(page.locator(selector)).toHaveCSS(
      "font-family",
      /Inter Variable/,
    );
  }
  await page.goto("settings/");
  await expect(page.locator(".specimen")).toContainText("Inter Variable");
  await expect(page.locator(".specimen code").first()).toHaveCSS(
    "font-family",
    /Geist Mono/,
  );
  expect(
    await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .some((r) => /Futuriora/i.test(r.name)),
    ),
  ).toBe(false);
});

test("Hero typography scales smoothly across the mobile layout change", async ({
  page,
}) => {
  await page.goto("./");
  await page.evaluate(() => document.fonts.ready);
  const sizes = [];
  for (const width of [390, 700, 701, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const heading = page.locator(".hero h1");
    sizes.push(
      await heading.evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
    );
    await expect(page.locator(".project").first()).toBeInViewport();
  }
  expect(sizes[0]).toBeLessThan(33);
  expect(Math.abs(sizes[2] - sizes[1])).toBeLessThan(1);
  expect(sizes[3]).toBeLessThan(72);
  expect(sizes[3]).toBeGreaterThan(64);
});

test("Section gaps separate lists clearly without rules", async ({ page }) => {
  await page.goto("./");
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const gaps = await page.evaluate(() => {
      const box = (selector: string) =>
        document.querySelector(selector)!.getBoundingClientRect();
      const title = box(".more-work .heading");
      const first = box(".more-work .entry");
      const next = box(".more-work .entry + .entry");
      const last = box(".more-work .entry:last-child");
      return {
        before: title.top - box("#work").bottom,
        after: first.top - title.bottom,
        row: next.top - first.bottom,
        section: box(".writing .heading").top - last.bottom,
      };
    });
    expect(gaps.after).toBeGreaterThanOrEqual(16);
    expect(gaps.after).toBeLessThan(gaps.row);
    expect(Math.min(gaps.before, gaps.section)).toBeGreaterThanOrEqual(
      gaps.row * 2,
    );
  }
});
