import { Award } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { cn } from "@/shared/lib/utils";
import { tierLabel, tierRingClassName } from "../lib/achievement-tier";
import type { EarnedAchievement } from "../models/achievement";

type AchievementBadgeProps = {
  achievement: EarnedAchievement;
};

export default function AchievementBadge({
  achievement,
}: Readonly<AchievementBadgeProps>) {
  const earnedOn = new Date(achievement.earnedAt).toLocaleDateString();

  return (
    <Tooltip>
      <TooltipTrigger
        className="hover:bg-muted flex flex-col items-center gap-2 rounded-lg p-2 text-center"
        aria-label={`${achievement.name}. ${achievement.description}. Earned ${earnedOn}.`}
      >
        <span
          className={cn(
            "bg-primary/15 grid size-12 place-items-center rounded-full border-2",
            tierRingClassName[achievement.tier]
          )}
        >
          <Award className="text-primary size-5" aria-hidden="true" />
        </span>
        <span className="text-xs leading-tight font-semibold">
          {achievement.name}
        </span>
        {achievement.tier === "None" ? null : (
          <span className="text-muted-foreground font-mono text-[9px] tracking-wider uppercase">
            {tierLabel[achievement.tier]}
          </span>
        )}
      </TooltipTrigger>
      <TooltipContent>
        <p className="font-medium">{achievement.name}</p>
        <p className="text-xs">{achievement.description}</p>
        <p className="text-xs opacity-75">Earned {earnedOn}</p>
      </TooltipContent>
    </Tooltip>
  );
}
