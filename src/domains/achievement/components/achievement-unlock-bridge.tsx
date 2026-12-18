"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { Award } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  selectIsAuthenticated,
  useUserStore,
} from "@/domains/user/state/user-store";
import { connectPlayerHub } from "@/shared/lib/signalr/player-hub-client";
import { onAchievementUnlockedPush } from "../api/achievement-push";

/**
 * Announces unlocks pushed over the player hub. Renders nothing.
 *
 * An unlock that also grants a title stays silent here: the title is the louder reward and two
 * toasts for one moment reads as a bug. Titles do not exist yet (.github#62), so nothing sets
 * that flag today and this path is inert until the title announcement exists to take over.
 */
export default function AchievementUnlockBridge() {
  const isAuthenticated = useUserStore(selectIsAuthenticated);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated) return;

    const unsubscribe = onAchievementUnlockedPush((unlocked) => {
      void queryClient.invalidateQueries({ queryKey: ["user-profile"] });

      if (unlocked.grantsTitle) return;

      toast.success(unlocked.name, {
        id: `achievement:${unlocked.achievementId}`,
        description: unlocked.description,
        icon: <Award className="size-4" />,
      });
    });

    void connectPlayerHub().catch(() => {});

    return unsubscribe;
  }, [isAuthenticated, queryClient]);

  return null;
}
