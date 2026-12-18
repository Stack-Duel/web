import type { EarnedAchievement } from "@/domains/achievement/models/achievement";

export function buildEarnedAchievement(
  overrides: Partial<EarnedAchievement> = {}
): EarnedAchievement {
  return {
    id: "achievement_1",
    code: "first-solve",
    name: "First Solve",
    description: "Solve your first problem.",
    category: "Solving",
    tier: "Bronze",
    iconKey: "code",
    isSecret: false,
    earnedAt: "2026-12-01T00:00:00.000Z",
    ...overrides,
  };
}
