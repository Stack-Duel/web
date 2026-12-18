import { test, expect } from "@playwright/test";
import { routerConfig } from "@/shared/router-config";

async function gotoOwnProfile(page: import("@playwright/test").Page) {
  await page.goto(routerConfig.dashboard.path);
  await page.locator('[data-cy="user-dropdown-trigger"]').click();
  await page.getByRole("menuitem", { name: "Profile" }).click();
  await expect(page).toHaveURL(/\/profile\//);
}

test(
  "the signed-in user's own profile has an achievements section",
  { tag: ["@regression"] },
  async ({ page }) => {
    await gotoOwnProfile(page);

    const achievements = page.locator('[data-slot="card"]', {
      hasText: "Achievements",
    });
    await expect(achievements).toBeVisible();

    const earnedCount = achievements.getByText(/^\d+ earned$/);
    const nothingEarnedYet = achievements.getByText(
      "Solve a problem to earn your first one."
    );
    await expect(earnedCount.or(nothingEarnedYet).first()).toBeVisible();
  }
);

test(
  "an earned achievement describes itself on hover",
  { tag: ["@regression"] },
  async ({ page }) => {
    await gotoOwnProfile(page);

    const achievements = page.locator('[data-slot="card"]', {
      hasText: "Achievements",
    });
    const badges = achievements.getByRole("button");

    test.skip(
      (await badges.count()) === 0,
      "the test account has not earned an achievement yet"
    );

    await badges.first().hover();

    await expect(page.getByRole("tooltip")).toContainText(/Earned/);
  }
);
