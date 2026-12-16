import { Award } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import AchievementBadge from "./achievement-badge";
import type { EarnedAchievement } from "../models/achievement";

type ProfileAchievementsCardProps = {
  achievements: EarnedAchievement[];
  isOwnProfile: boolean;
};

export default function ProfileAchievementsCard({
  achievements,
  isOwnProfile,
}: Readonly<ProfileAchievementsCardProps>) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="size-4" />
          Achievements
          {achievements.length > 0 ? (
            <span className="text-muted-foreground font-mono text-xs font-normal tabular-nums">
              {achievements.length} earned
            </span>
          ) : null}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {achievements.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            {isOwnProfile
              ? "Solve a problem to earn your first one."
              : "No achievements earned yet."}
          </p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-1">
            {achievements.map((achievement) => (
              <AchievementBadge
                key={achievement.id}
                achievement={achievement}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
