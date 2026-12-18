"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Pencil } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/shared/components/ui/avatar";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { routerConfig } from "@/shared/router-config";
import { defaultBannerStyle } from "@/domains/user/lib/default-banner";
import type { UserProfile } from "@/domains/user/models/user-profile";

const BIO_CLAMP_LENGTH = 180;

type ProfileHeaderProps = {
  profile: UserProfile;
};

export default function ProfileHeader({
  profile,
}: Readonly<ProfileHeaderProps>) {
  const [bioExpanded, setBioExpanded] = useState(false);

  const bio = profile.bio?.trim() ?? "";
  const isBioLong = bio.length > BIO_CLAMP_LENGTH;

  return (
    <div className="flex flex-col">
      <div
        className="h-28 rounded-xl sm:h-36"
        style={defaultBannerStyle}
        aria-hidden="true"
      />

      <div className="-mt-8 flex flex-col gap-3 px-4 sm:-mt-10 sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:px-6">
        <div className="flex min-w-0 items-end gap-4">
          <Avatar className="bg-background ring-background size-20 shrink-0 rounded-xl ring-3 after:rounded-xl sm:size-24">
            <AvatarImage
              src={profile.imageUrl ?? undefined}
              alt={profile.username}
              className="rounded-xl"
            />
            <AvatarFallback className="rounded-xl text-2xl">
              {profile.username[0]?.toUpperCase() ?? "U"}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 pb-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-xl font-semibold sm:text-2xl">
                {profile.username}
              </h1>
              {profile.isPrivate ? (
                <Badge variant="secondary" className="shrink-0">
                  <Lock className="size-3" />
                  Private
                </Badge>
              ) : null}
            </div>
            <p className="text-muted-foreground text-xs">
              Member since {new Date(profile.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {profile.isOwnProfile ? (
          <Button asChild variant="outline" size="sm" className="shrink-0">
            <Link href={routerConfig.settingsProfile.path}>
              <Pencil />
              Edit profile
            </Link>
          </Button>
        ) : null}
      </div>

      {profile.stats ? (
        <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 px-4 pt-3 text-sm sm:px-6">
          <span>
            <b className="text-foreground font-semibold tabular-nums">
              {profile.stats.acceptedSolveCount}
            </b>{" "}
            solved
          </span>
          <span>
            <b className="text-foreground font-semibold tabular-nums">
              {profile.stats.distinctLanguagesUsed}
            </b>{" "}
            {profile.stats.distinctLanguagesUsed === 1
              ? "language"
              : "languages"}
          </span>
          <span>
            <b className="text-foreground font-semibold tabular-nums">
              {profile.stats.distinctDifficultiesSolved}
            </b>{" "}
            {profile.stats.distinctDifficultiesSolved === 1
              ? "difficulty"
              : "difficulties"}
          </span>
        </div>
      ) : null}

      <div className="px-4 pt-2 sm:px-6">
        {bio ? (
          <>
            <p className="max-w-prose text-sm">
              {isBioLong && !bioExpanded
                ? `${bio.slice(0, BIO_CLAMP_LENGTH).trimEnd()}…`
                : bio}
            </p>
            {isBioLong ? (
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 text-xs"
                onClick={() => setBioExpanded((expanded) => !expanded)}
              >
                {bioExpanded ? "Show less" : "Show more"}
              </Button>
            ) : null}
          </>
        ) : (
          <p className="text-muted-foreground text-sm">No bio yet.</p>
        )}
      </div>
    </div>
  );
}
