import type { UserProfile } from "@/domains/user/models/user-profile";

export function buildUserProfile(
  overrides: Partial<UserProfile> = {}
): UserProfile {
  return {
    id: "user_1",
    username: "testuser",
    bio: null,
    imageUrl: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    isPrivate: false,
    isOwnProfile: false,
    gameModeStats: [],
    recentGames: [],
    recentSubmissions: [],
    submissionCalendar: [],
    submissionCalendarRangeStart: "2026-01-01",
    submissionCalendarRangeEnd: "2026-12-31",
    stats: null,
    achievements: [],
    ...overrides,
  };
}
