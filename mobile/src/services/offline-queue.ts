import AsyncStorage from "@react-native-async-storage/async-storage";
import type { SessionUpload } from "../types/api";

const QUEUE_KEY = "kira.session.queue.v1";

export type QueuedSession = SessionUpload & {
  queued_at: string;
  sync_status: "pending" | "failed";
  last_error?: string;
};

export async function enqueueSession(session: SessionUpload): Promise<void> {
  const queue = await readQueue();
  queue.push({
    ...session,
    queued_at: new Date().toISOString(),
    sync_status: "pending",
  });
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export async function readQueue(): Promise<QueuedSession[]> {
  const raw = await AsyncStorage.getItem(QUEUE_KEY);
  if (!raw) return [];
  return JSON.parse(raw) as QueuedSession[];
}

export async function replaceQueue(queue: QueuedSession[]): Promise<void> {
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export async function pendingCount(): Promise<number> {
  return (await readQueue()).length;
}
