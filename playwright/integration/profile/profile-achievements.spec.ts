import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import type { UserProfile } from "@/domains/user/models/user-profile";
import { buildUser } from "@/test/factories/user";
import { buildUserProfile } from "@/test/factories/user-profile";
import { buildEarnedAchievement } from "@/test/factories/achievement";
import { mockJson } from "../../support/route-mock";

const profileRoute = /\/api\/v1\/user\/profile\/[^/?]+$/;
const accountRoute = /\/api\/v1\/user(?:\?.*)?$/;

async function visitProfile(page: Page, profile: UserProfile) {
  await mockJson(page, accountRoute, buildUser({ username: "viewer" }));
  await mockJson(page, profileRoute, profile);
  await page.goto(`/profile/${profile.username}`);
}

test(
  "earned achievements are listed on a profile with their tier",
  { tag: ["@integration"] },
  async ({ page }) => {
    await visitProfile(
      page,
      buildUserProfile({
        username: "ada",
        achievements: [
          buildEarnedAchievement({
            id: "a1",
            name: "First Solve",
            tier: "Bronze",
          }),
          buildEarnedAchievement({
            id: "a2",
            code: "polyglot",
            name: "Polyglot",
            tier: "Gold",
          }),
        ],
      })
    );

    await expect(page.getByText("Achievements", { exact: true })).toBeVisible();
    await expect(page.getByText("2 earned")).toBeVisible();
    await expect(page.getByText("First Solve")).toBeVisible();
    await expect(page.getByText("Polyglot")).toBeVisible();
    await expect(page.getByText("Bronze")).toBeVisible();
    await expect(page.getByText("Gold")).toBeVisible();
  }
);

test(
  "hovering an achievement reveals what it was earned for",
  { tag: ["@integration"] },
  async ({ page }) => {
    await visitProfile(
      page,
      buildUserProfile({
        username: "ada",
        achievements: [
          buildEarnedAchievement({
            name: "Polyglot",
            description: "Solve problems in three different languages.",
          }),
        ],
      })
    );

    await page.getByText("Polyglot").hover();

    await expect(
      page.getByText("Solve problems in three different languages.")
    ).toBeVisible();
  }
);

test(
  "a visitor sees an empty achievements section rather than a missing one",
  { tag: ["@integration"] },
  async ({ page }) => {
    await visitProfile(
      page,
      buildUserProfile({ username: "ada", achievements: [] })
    );

    await expect(page.getByText("Achievements", { exact: true })).toBeVisible();
    await expect(page.getByText("No achievements earned yet.")).toBeVisible();
    await expect(page.getByText(/^\d+ earned$/)).toBeHidden();
  }
);

test(
  "the owner of an empty profile is told how to earn their first one",
  { tag: ["@integration"] },
  async ({ page }) => {
    await visitProfile(
      page,
      buildUserProfile({
        username: "ada",
        isOwnProfile: true,
        achievements: [],
      })
    );

    await expect(
      page.getByText("Solve a problem to earn your first one.")
    ).toBeVisible();
  }
);
