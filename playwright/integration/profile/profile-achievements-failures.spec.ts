import { test, expect } from "@playwright/test";
import { buildUserProfile } from "@/test/factories/user-profile";
import { buildEarnedAchievement } from "@/test/factories/achievement";
import {
  buildPrivateProfile,
  mockAccount,
  mockProfileFailingOnce,
  mockProfileFailingUntilRecovered,
  mockProfileFailure,
  mockProfileNeverResolving,
  visitProfile,
  achievementsSection,
} from "./mocks";

test(
  "a failed profile load offers a retry instead of the achievements card",
  { tag: ["@integration"] },
  async ({ page }) => {
    await mockAccount(page);
    await mockProfileFailure(page);

    await page.goto("/profile/ada");

    await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
    await expect(achievementsSection(page)).toBeHidden();
  }
);

test(
  "a profile load that fails once recovers without the viewer doing anything",
  { tag: ["@integration"] },
  async ({ page }) => {
    await mockAccount(page);
    await mockProfileFailingOnce(
      page,
      buildUserProfile({
        username: "ada",
        achievements: [buildEarnedAchievement({ name: "First Solve" })],
      })
    );

    await page.goto("/profile/ada");

    await expect(achievementsSection(page)).toBeVisible();
    await expect(page.getByText("First Solve")).toBeVisible();
    await expect(page.getByRole("button", { name: "Try again" })).toBeHidden();
  }
);

test(
  "retrying a sustained failure renders the achievements that were there all along",
  { tag: ["@integration"] },
  async ({ page }) => {
    await mockAccount(page);
    const broker = await mockProfileFailingUntilRecovered(
      page,
      buildUserProfile({
        username: "ada",
        achievements: [buildEarnedAchievement({ name: "First Solve" })],
      })
    );

    await page.goto("/profile/ada");
    await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();

    broker.isAvailable = true;
    await page.getByRole("button", { name: "Try again" }).click();

    await expect(achievementsSection(page)).toBeVisible();
    await expect(page.getByText("First Solve")).toBeVisible();
  }
);

test(
  "a profile that is still loading shows the skeleton rather than an empty achievements card",
  { tag: ["@integration"] },
  async ({ page }) => {
    await mockAccount(page);
    await mockProfileNeverResolving(page);

    await page.goto("/profile/ada");

    await expect(page.getByLabel("Loading profile")).toBeVisible();
    await expect(achievementsSection(page)).toBeHidden();
  }
);

test(
  "a private profile hides achievements entirely rather than showing an empty list",
  { tag: ["@integration"] },
  async ({ page }) => {
    await visitProfile(page, buildPrivateProfile({ username: "ada" }));

    await expect(page.getByText("This profile is private.")).toBeVisible();
    await expect(achievementsSection(page)).toBeHidden();
  }
);

test(
  "a profile that omits the achievements list is treated as having earned none",
  { tag: ["@integration"] },
  async ({ page }) => {
    await visitProfile(
      page,
      buildUserProfile({ username: "ada", achievements: null })
    );

    await expect(achievementsSection(page)).toBeVisible();
    await expect(page.getByText("No achievements earned yet.")).toBeVisible();
  }
);

test(
  "an untiered achievement is shown without a tier label",
  { tag: ["@integration"] },
  async ({ page }) => {
    await visitProfile(
      page,
      buildUserProfile({
        username: "ada",
        achievements: [
          buildEarnedAchievement({ name: "Trailblazer", tier: "None" }),
        ],
      })
    );

    await expect(page.getByText("Trailblazer")).toBeVisible();
    await expect(
      page.getByText(/^(Bronze|Silver|Gold|Platinum)$/)
    ).toBeHidden();
  }
);
