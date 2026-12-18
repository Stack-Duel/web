import type { Page } from "@playwright/test";
import type { User } from "@/domains/user/models/user";
import type { UserProfile } from "@/domains/user/models/user-profile";
import { buildUser } from "@/test/factories/user";
import { buildUserProfile } from "@/test/factories/user-profile";
import { mockJson } from "../../support/route-mock";

export const profileRoute = /\/api\/v1\/user\/profile\/[^/?]+$/;
export const accountRoute = /\/api\/v1\/user(?:\?.*)?$/;

export async function mockAccount(page: Page, overrides: Partial<User> = {}) {
  await mockJson(
    page,
    accountRoute,
    buildUser({ username: "viewer", ...overrides })
  );
}

export async function mockProfile(page: Page, profile: UserProfile) {
  await mockJson(page, profileRoute, profile);
}

export async function mockProfileFailure(page: Page, status = 500) {
  await page.route(profileRoute, async (route) => {
    await route.fulfill({
      status,
      json: { message: "Couldn't load this profile." },
    });
  });
}

export async function mockProfileFailingOnce(page: Page, profile: UserProfile) {
  let attempt = 0;

  await page.route(profileRoute, async (route) => {
    attempt += 1;

    if (attempt === 1) {
      await route.fulfill({
        status: 500,
        json: { message: "Couldn't load this profile." },
      });
      return;
    }

    await route.fulfill({ json: profile });
  });
}

export async function mockProfileFailingUntilRecovered(
  page: Page,
  profile: UserProfile
) {
  const broker = { isAvailable: false };

  await page.route(profileRoute, async (route) => {
    if (broker.isAvailable) {
      await route.fulfill({ json: profile });
      return;
    }

    await route.fulfill({
      status: 500,
      json: { message: "Couldn't load this profile." },
    });
  });

  return broker;
}

export async function mockProfileNeverResolving(page: Page) {
  await page.route(profileRoute, () => {});
}

export function buildPrivateProfile(
  overrides: Partial<UserProfile> = {}
): UserProfile {
  return buildUserProfile({
    gameModeStats: null,
    recentGames: null,
    recentSubmissions: null,
    submissionCalendar: null,
    submissionCalendarRangeStart: null,
    submissionCalendarRangeEnd: null,
    isPrivate: true,
    achievements: null,
    ...overrides,
  });
}

export async function visitProfile(page: Page, profile: UserProfile) {
  await mockAccount(page);
  await mockProfile(page, profile);
  await page.goto(`/profile/${profile.username}`);
}

export function achievementsSection(page: Page) {
  return page
    .locator('[data-slot="card-title"]')
    .filter({ hasText: /^Achievements/ });
}
