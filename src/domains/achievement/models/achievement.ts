export type AchievementCategory = "Solving" | "Streak" | "Dueling" | "Feedback";

export type AchievementTier =
  "None" | "Bronze" | "Silver" | "Gold" | "Platinum";

export interface EarnedAchievement {
  id: string;
  code: string;
  name: string;
  description: string;
  category: AchievementCategory;
  tier: AchievementTier;
  iconKey: string;
  isSecret: boolean;
  earnedAt: string;
}
