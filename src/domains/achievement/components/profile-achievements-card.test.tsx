import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import ProfileAchievementsCard from "./profile-achievements-card";
import type { EarnedAchievement } from "../models/achievement";

function achievement(
  overrides: Partial<EarnedAchievement> = {}
): EarnedAchievement {
  return {
    id: "a1",
    code: "first-solve",
    name: "First Blood",
    description: "Solve your first problem",
    category: "Solving",
    tier: "Bronze",
    iconKey: "first-solve",
    isSecret: false,
    earnedAt: "2026-11-04T00:00:00.000Z",
    ...overrides,
  };
}

function renderCard(achievements: EarnedAchievement[], isOwnProfile = false) {
  return render(
    <TooltipProvider>
      <ProfileAchievementsCard
        achievements={achievements}
        isOwnProfile={isOwnProfile}
      />
    </TooltipProvider>
  );
}

describe("ProfileAchievementsCard", () => {
  it("lists every earned achievement with its tier", () => {
    renderCard([
      achievement(),
      achievement({ id: "a2", name: "Centurion", tier: "Gold" }),
    ]);

    expect(screen.getByText("First Blood")).toBeVisible();
    expect(screen.getByText("Centurion")).toBeVisible();
    expect(screen.getByText("Bronze")).toBeVisible();
    expect(screen.getByText("Gold")).toBeVisible();
  });

  it("counts what has been earned", () => {
    renderCard([achievement(), achievement({ id: "a2" })]);

    expect(screen.getByText("2 earned")).toBeVisible();
  });

  it("invites the owner to earn their first one", () => {
    renderCard([], true);

    expect(
      screen.getByText("Solve a problem to earn your first one.")
    ).toBeVisible();
  });

  it("states plainly that a visited profile has none", () => {
    renderCard([], false);

    expect(screen.getByText("No achievements earned yet.")).toBeVisible();
    expect(screen.queryByText(/2 earned/)).toBeNull();
  });

  it("omits the tier label when a definition carries no tier", () => {
    renderCard([achievement({ tier: "None" })]);

    expect(screen.getByText("First Blood")).toBeVisible();
    expect(screen.queryByText("Bronze")).toBeNull();
  });

  it("describes each badge for assistive tech", () => {
    renderCard([achievement()]);

    expect(
      screen.getByRole("button", {
        name: /First Blood\. Solve your first problem\. Earned/,
      })
    ).toBeVisible();
  });
});
