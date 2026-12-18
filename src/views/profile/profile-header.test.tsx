import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import ProfileHeader from "./profile-header";
import { buildUserProfile } from "@/test/factories/user-profile";
import type { UserStats } from "@/domains/user/models/user-profile";

function buildStats(overrides: Partial<UserStats> = {}): UserStats {
  return {
    acceptedSolveCount: 0,
    distinctDifficultiesSolved: 0,
    distinctLanguagesUsed: 0,
    currentSolveStreak: 0,
    longestSolveStreak: 0,
    lastSolveDateUtc: null,
    gamesPlayed: 0,
    gamesWon: 0,
    gamesLost: 0,
    gamesDrawn: 0,
    currentWinStreak: 0,
    longestWinStreak: 0,
    bugReportsSubmitted: 0,
    ...overrides,
  };
}

function renderWithStats(stats: Partial<UserStats>) {
  render(
    <ProfileHeader
      profile={buildUserProfile({ username: "ada", stats: buildStats(stats) })}
    />
  );
}

describe("ProfileHeader stats", () => {
  it("counts a single solved difficulty in the singular", () => {
    renderWithStats({ distinctDifficultiesSolved: 1 });

    expect(screen.getByText("difficulty")).toBeVisible();
    expect(screen.queryByText("difficulties")).not.toBeInTheDocument();
  });

  it("counts several solved difficulties in the plural", () => {
    renderWithStats({ distinctDifficultiesSolved: 3 });

    expect(screen.getByText("difficulties")).toBeVisible();
  });

  it("counts no solved difficulties in the plural", () => {
    renderWithStats({ distinctDifficultiesSolved: 0 });

    expect(screen.getByText("difficulties")).toBeVisible();
  });

  it("counts a single language in the singular", () => {
    renderWithStats({ distinctLanguagesUsed: 1 });

    expect(screen.getByText("language")).toBeVisible();
    expect(screen.queryByText("languages")).not.toBeInTheDocument();
  });
});
