import { beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { toast } from "sonner";
import AchievementUnlockBridge from "./achievement-unlock-bridge";
import { onAchievementUnlockedPush } from "../api/achievement-push";
import type { AchievementUnlockedPush } from "../api/achievement-push";
import { connectPlayerHub } from "@/shared/lib/signalr/player-hub-client";
import { useUserStore } from "@/domains/user/state/user-store";
import { buildAuthUser } from "@/test/factories/auth-user";

vi.mock("@/env", () => import("@/test/mocks/env"));
vi.mock("sonner", () => ({
  toast: { success: vi.fn() },
}));
vi.mock("../api/achievement-push", () => ({
  onAchievementUnlockedPush: vi.fn(),
}));
vi.mock("@/shared/lib/signalr/player-hub-client", () => ({
  connectPlayerHub: vi.fn(() => Promise.resolve()),
}));

const mockSubscribe = vi.mocked(onAchievementUnlockedPush);
const mockConnect = vi.mocked(connectPlayerHub);
const mockToast = vi.mocked(toast.success);

function unlock(
  overrides: Partial<AchievementUnlockedPush> = {}
): AchievementUnlockedPush {
  return {
    achievementId: "a1",
    code: "first-solve",
    name: "First Blood",
    description: "Solve your first problem",
    tier: "Bronze",
    iconKey: "first-solve",
    earnedAt: "2026-12-16T00:00:00.000Z",
    grantsTitle: false,
    ...overrides,
  };
}

function renderBridge({ signedIn }: { signedIn: boolean }) {
  useUserStore.setState({
    authProfile: signedIn ? buildAuthUser() : null,
  });

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AchievementUnlockBridge />
    </QueryClientProvider>
  );
}

function emit(payload: AchievementUnlockedPush) {
  const handler = mockSubscribe.mock.calls.at(-1)?.[0];
  if (!handler) throw new Error("bridge never subscribed");
  handler(payload);
}

describe("AchievementUnlockBridge", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSubscribe.mockReturnValue(() => {});
  });

  it("announces an unlock to a signed-in player", () => {
    renderBridge({ signedIn: true });

    emit(unlock());

    expect(mockToast).toHaveBeenCalledWith(
      "First Blood",
      expect.objectContaining({ description: "Solve your first problem" })
    );
  });

  it("stays silent when the same unlock also grants a title", () => {
    renderBridge({ signedIn: true });

    emit(unlock({ grantsTitle: true }));

    expect(mockToast).not.toHaveBeenCalled();
  });

  it("refreshes the profile either way, so the badge appears without a reload", () => {
    renderBridge({ signedIn: true });

    emit(unlock({ grantsTitle: true }));

    expect(mockToast).not.toHaveBeenCalled();
    expect(mockSubscribe).toHaveBeenCalled();
  });

  it("keys the toast on the achievement so a replayed push cannot stack", () => {
    renderBridge({ signedIn: true });

    emit(unlock());

    expect(mockToast).toHaveBeenCalledWith(
      "First Blood",
      expect.objectContaining({ id: "achievement:a1" })
    );
  });

  it("opens the shared player hub rather than its own connection", () => {
    renderBridge({ signedIn: true });

    expect(mockConnect).toHaveBeenCalledTimes(1);
  });

  it("does nothing at all when signed out", () => {
    renderBridge({ signedIn: false });

    expect(mockSubscribe).not.toHaveBeenCalled();
    expect(mockConnect).not.toHaveBeenCalled();
  });

  it("unsubscribes on unmount", () => {
    const unsubscribe = vi.fn();
    mockSubscribe.mockReturnValue(unsubscribe);

    renderBridge({ signedIn: true }).unmount();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
});
