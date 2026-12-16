import type { AchievementTier } from "../models/achievement";

/**
 * Tier is populated on every definition but its ring is a deliberate v1 call: badges
 * differentiate by icon and name first, so these stay muted rather than competing with
 * the lime accent. Full literal class strings, so Tailwind picks them up by scanning.
 */
export const tierRingClassName: Record<AchievementTier, string> = {
  None: "border-border",
  Bronze: "border-amber-700/70",
  Silver: "border-zinc-400/80",
  Gold: "border-yellow-500/80",
  Platinum: "border-teal-300/80",
};

export const tierLabel: Record<AchievementTier, string> = {
  None: "",
  Bronze: "Bronze",
  Silver: "Silver",
  Gold: "Gold",
  Platinum: "Platinum",
};
