import { expect, test } from "@playwright/test";

for (const width of [390, 768, 1440]) {
  test(`landing has no horizontal scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("светится");
    const { overflow, offenders } = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const offenders = [...document.querySelectorAll("body *")]
        .filter((el) => el.getBoundingClientRect().right > vw + 0.5)
        .slice(0, 8)
        .map((el) => {
          const cls = typeof el.className === "string" ? el.className : "";
          const text = (el.textContent ?? "").trim().slice(0, 40);
          return `${el.tagName}.${cls.slice(0, 60)} right=${Math.round(el.getBoundingClientRect().right)} «${text}»`;
        });
      return { overflow: document.documentElement.scrollWidth - vw, offenders };
    });
    expect(overflow, offenders.join(" | ")).toBeLessThanOrEqual(0);
    await page.screenshot({ path: `e2e-shots/landing-${width}.png`, fullPage: true });
  });
}

test("landing shows the zxcrunet label", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("zxcrunet");
  await expect(page.getByRole("banner").getByText("zxcrunet")).toBeVisible();
});

test("picking a neon repaints the page", async ({ page }) => {
  await page.goto("/");
  const scope = page.locator("main").locator("..");

  await page.getByRole("radio", { name: "Неон-роза" }).click();

  await expect(scope).toHaveAttribute("style", /--accent:\s*#ff4f8b/);
  await expect(page.getByRole("radio", { name: "Неон-роза" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
});

test("component showcase renders and is not indexed", async ({ page }) => {
  await page.goto("/ui");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Компоненты zxcrunet");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("platform theme defaults to zxc on landing, calm dark on /app, and switches cleanly", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });

  // Landing opens in signature ZXC mode by default
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-ui-theme", "zxc");

  // Workspace routes default to calm dark mode when user has not picked explicitly
  await page.goto("/app/login");
  await expect(page.locator("html")).toHaveAttribute("data-ui-theme", "dark");
  await page.screenshot({ path: "e2e-shots/auth-dark-1440.png", fullPage: true });

  // Switching to light mode persists across routes
  await page.getByRole("radio", { name: "Светлая" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-ui-theme", "light");
  await page.screenshot({ path: "e2e-shots/auth-light-1440.png", fullPage: true });

  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-ui-theme", "light");
  await page.screenshot({ path: "e2e-shots/landing-light-1440.png", fullPage: true });

  await page.getByRole("radio", { name: "Тёмная" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-ui-theme", "dark");
  await page.screenshot({ path: "e2e-shots/landing-dark-1440.png", fullPage: true });

  // Showcase /zxc always preserves its explicit ZXC scope even while html is in calm dark mode
  await page.goto("/zxc");
  await expect(page.locator('[data-ui-theme="zxc"]').first()).toBeVisible();
});
