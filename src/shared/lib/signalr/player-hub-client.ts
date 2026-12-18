import { createHubClient } from "@/shared/lib/signalr/create-hub-client";
import type { HubClient } from "@/shared/lib/signalr/create-hub-client";

/**
 * Every realtime feature shares this one connection. A browser pays for each hub it opens and
 * the hosted SignalR tier caps concurrent connections, so game rooms, submission results and
 * achievement unlocks all arrive over the same socket. The per-feature modules beside this one
 * are thin wrappers that register their own handlers on it.
 */
let client: HubClient | null = null;

const reconnectHandlers = new Set<() => void>();

export const playerHub = (): HubClient => {
  client ??= createHubClient("/hubs/player", {
    onReconnected: () => {
      for (const handler of reconnectHandlers) {
        handler();
      }
    },
  });

  return client;
};

export const onPlayerHubReconnected = (handler: () => void): (() => void) => {
  reconnectHandlers.add(handler);
  return () => {
    reconnectHandlers.delete(handler);
  };
};

export const connectPlayerHub = async (): Promise<void> => {
  await playerHub().ensureConnected();
};
