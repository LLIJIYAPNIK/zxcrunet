/** Card samples (no backend): no horizontal scroll, screenshots for review. */
import { expect, test } from "@playwright/test";

const PAGES = [
  ["personal", "/ui/sample/personal", "Саша Орлов: игры, книги и сериалы"],
  ["games", "/ui/sample/personal/games", "Игры"],
  ["dark-souls", "/ui/sample/personal/dark-souls", "Dark Souls"],
  ["gothic", "/ui/sample/gothic", "Мира Чернова рисует то, что снится после полуночи"],
  ["zxc-sample", "/ui/sample/zxc", "Александр Кулебякин"],
  ["zxc-page", "/zxc", "Александр Кулебякин"],
  ["zxc-detail", "/zxc/games/dark-souls-iii", "Dark Souls III"],
  ["zxc-sample-detail", "/ui/sample/zxc/games/cyberpunk-2077", "Cyberpunk 2077"],
  [
    "classic-business",
    "/business",
    "Дмитрий Соколов — инженер интерфейсов и продуктовый архитектор",
  ],
  ["classic-personal", "/personal", "Елена Морозова"],
  ["classic-personal-detail", "/personal/books/master-and-margarita", "Мастер и Маргарита"],
] as const;

for (const [name, path, heading] of PAGES) {
  for (const width of [390, 768, 1440]) {
    test(`${name} sample fits ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);

      await expect(page.getByRole("heading", { level: name === "games" ? 2 : 1 })).toHaveText(
        heading,
      );
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
      await page.screenshot({ path: `e2e-shots/sample-${name}-${width}.png`, fullPage: true });
    });
  }
}

test("a guest's shelf filter is remembered", async ({ page }) => {
  await page.goto("/ui/sample/personal/games");
  const filters = page.getByRole("group", { name: "Статус" });
  await filters.getByRole("button", { name: "Брошено" }).click();
  await expect(page.getByText("Mortal Kombat 1").first()).toBeVisible();
  await expect(page.getByText("Elden Ring")).toHaveCount(0);

  await page.reload();
  await expect(filters.getByRole("button", { name: "Брошено" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("spoilers are blurred until asked", async ({ page }) => {
  await page.goto("/ui/sample/personal/dark-souls");
  const button = page.getByRole("button", { name: "Показать спойлеры" });
  await button.click();
  await expect(page.getByRole("button", { name: "Скрыть спойлеры" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("zxc page navigates deep into titles, spoilers and related links", async ({ page }) => {
  await page.goto("/zxc");
  await page
    .getByRole("link", { name: /Dark Souls III/i })
    .first()
    .click();
  await expect(page).toHaveURL(/\/zxc\/games\/dark-souls-iii$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dark Souls III");
  await expect(page.getByText("Раб-рыцарь Гаэль").first()).toBeVisible();

  await page.getByRole("button", { name: "Показать спойлеры" }).click();
  await expect(page.getByRole("button", { name: "Скрыть спойлеры" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page
    .getByRole("link", { name: /Berserk/i })
    .first()
    .click();
  await expect(page).toHaveURL(/\/zxc\/anime\/berserk-1997$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Berserk");
});

test("zxc block sample navigates deep inside /ui/sample/zxc without 404", async ({ page }) => {
  await page.goto("/ui/sample/zxc");
  await page
    .getByRole("link", { name: /Cyberpunk 2077/i })
    .first()
    .click();
  await expect(page).toHaveURL(/\/ui\/sample\/zxc\/games\/cyberpunk-2077$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cyberpunk 2077");
  await expect(page.getByText("Phantom Liberty").first()).toBeVisible();

  await page
    .getByRole("link", { name: /Бегущий по лезвию 2049/i })
    .first()
    .click();
  await expect(page).toHaveURL(/\/ui\/sample\/zxc\/films\/blade-runner-2049$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Бегущий по лезвию 2049");
});

test("classic personal page opens book detail without 404", async ({ page }) => {
  await page.goto("/personal");
  await page
    .getByRole("link", { name: /Мастер и Маргарита/i })
    .first()
    .click();
  await expect(page).toHaveURL(/\/personal\/books\/master-and-margarita$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Мастер и Маргарита");
});
