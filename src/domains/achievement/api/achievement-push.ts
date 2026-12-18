import { z } from "zod";
import { playerHub } from "@/shared/lib/signalr/player-hub-client";

const ACHIEVEMENT_UNLOCKED_EVENT = "AchievementUnlocked";

const achievementUnlockedSchema = z.object({
  achievementId: z.string().min(1),
  code: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  tier: z.enum(["None", "Bronze", "Silver", "Gold", "Platinum"]),
  iconKey: z.string(),
  earnedAt: z.string().min(1),
  grantsTitle: z.boolean(),
});

export type AchievementUnlockedPush = z.infer<typeof achievementUnlockedSchema>;

export const onAchievementUnlockedPush = (
  handler: (payload: AchievementUnlockedPush) => void
): (() => void) => {
  const connection = playerHub().getConnectionWithoutStarting();

  const guardedHandler = (payload: unknown) => {
    const parsed = achievementUnlockedSchema.safeParse(payload);
    if (!parsed.success) return;

    handler(parsed.data);
  };

  connection.on(ACHIEVEMENT_UNLOCKED_EVENT, guardedHandler);
  return () => connection.off(ACHIEVEMENT_UNLOCKED_EVENT, guardedHandler);
};
