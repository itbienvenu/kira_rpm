import * as Network from "expo-network";
import { uploadSession } from "./clinical-service";
import { readQueue, replaceQueue } from "./offline-queue";

export async function syncPendingSessions(): Promise<{ synced: number; failed: number }> {
  const state = await Network.getNetworkStateAsync();
  if (!state.isConnected) {
    return { synced: 0, failed: 0 };
  }

  const queue = await readQueue();
  const remaining = [];
  let synced = 0;
  let failed = 0;

  for (const item of queue) {
    try {
      const { queued_at, sync_status, last_error, ...payload } = item;
      void queued_at;
      void sync_status;
      void last_error;
      await uploadSession(payload);
      synced += 1;
    } catch (err) {
      failed += 1;
      remaining.push({
        ...item,
        sync_status: "failed" as const,
        last_error: err instanceof Error ? err.message : "sync_failed",
      });
    }
  }

  await replaceQueue(remaining);
  return { synced, failed };
}
