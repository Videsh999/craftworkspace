import { clockIn, clockOut } from "@/lib/server/platform";
import { requestLeave } from "@/lib/server/self";
import { createClaim, requestAway, toggleWallLike, writeWall } from "@/lib/server/life";

const CACHE_KEY = "tronx-desk-cache";
const OUTBOX_KEY = "tronx-outbox";
const KEEP = new Set([
  "day",
  "leave-book",
  "self",
  "away",
  "claims",
  "payslips",
  "holidays",
  "wall",
  "crew",
  "attendance",
  "overtime",
  "my-desk",
  "notifications",
  "workspace",
]);

export type OutboxKind = "clock-in" | "clock-out" | "leave" | "away" | "claim" | "wall" | "like";

type OutboxItem = {
  id: string;
  kind: OutboxKind;
  payload: Record<string, unknown>;
  at: string;
};

type CacheEntry = { key: readonly unknown[]; data: unknown; updated: number };

function sameKey(a: readonly unknown[], b: readonly unknown[]) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function loadMemory() {
  if (memory) return memory;
  if (typeof localStorage === "undefined") {
    memory = [];
    return memory;
  }
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    const parsed = raw ? (JSON.parse(raw) as CacheEntry[]) : [];
    memory = Array.isArray(parsed) ? parsed : [];
  } catch {
    memory = [];
  }
  return memory;
}

export function readCached<T>(key: readonly unknown[]): T | undefined {
  const hit = loadMemory().find((entry) => sameKey(entry.key, key));
  return hit?.data as T | undefined;
}

export function readCachedAt(key: readonly unknown[]) {
  return loadMemory().find((entry) => sameKey(entry.key, key))?.updated;
}

const listeners = new Set<() => void>();
let flushing = false;
let current = { offline: false, waiting: 0, flushing: false };
let memory: CacheEntry[] | null = null;

function emit() {
  current = { offline: isOffline(), waiting: readOutbox().length, flushing };
  for (const listener of listeners) listener();
}

export function isOffline() {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

if (typeof window !== "undefined") {
  window.addEventListener("online", emit);
  window.addEventListener("offline", emit);
}

export function subscribeOffline(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function offlineSnapshot() {
  const nextOffline = isOffline();
  const nextWaiting = readOutbox().length;
  if (current.offline === nextOffline && current.waiting === nextWaiting && current.flushing === flushing) return current;
  current = { offline: nextOffline, waiting: nextWaiting, flushing };
  return current;
}

function readOutbox(): OutboxItem[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(OUTBOX_KEY);
    const parsed = raw ? (JSON.parse(raw) as OutboxItem[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeOutbox(items: OutboxItem[]) {
  localStorage.setItem(OUTBOX_KEY, JSON.stringify(items));
  emit();
}

export function enqueue(kind: OutboxKind, payload: Record<string, unknown> = {}) {
  const items = readOutbox();
  items.push({ id: `${Date.now()}-${items.length}`, kind, payload, at: new Date().toISOString() });
  writeOutbox(items);
}

function isNetwork(err: unknown) {
  if (isOffline()) return true;
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return msg.includes("failed to fetch") || msg.includes("network") || msg.includes("load failed") || msg.includes("offline");
}

export async function runOrQueue<T>(kind: OutboxKind, payload: Record<string, unknown>, run: () => Promise<T>): Promise<{ queued: true } | { queued: false; result: T }> {
  if (isOffline()) {
    enqueue(kind, payload);
    return { queued: true };
  }
  try {
    const result = await run();
    return { queued: false, result };
  } catch (err) {
    if (!isNetwork(err)) throw err;
    enqueue(kind, payload);
    return { queued: true };
  }
}

async function dispatch(item: OutboxItem) {
  if (item.kind === "clock-in") return clockIn({ data: { note: String(item.payload.note ?? "") } });
  if (item.kind === "clock-out") return clockOut();
  if (item.kind === "leave") return requestLeave({ data: item.payload as never });
  if (item.kind === "away") return requestAway({ data: item.payload as never });
  if (item.kind === "claim") return createClaim({ data: item.payload as never });
  if (item.kind === "wall") return writeWall({ data: item.payload as never });
  return toggleWallLike({ data: { postId: String(item.payload.postId ?? "") } });
}

export async function flushOutbox(): Promise<{ sent: number; left: number; error?: string }> {
  if (flushing || isOffline() || readOutbox().length === 0) return { sent: 0, left: readOutbox().length };
  flushing = true;
  emit();
  let sent = 0;
  let error: string | undefined;
  try {
    while (readOutbox().length > 0) {
      if (isOffline()) break;
      const next = readOutbox()[0];
      if (!next) break;
      try {
        await dispatch(next);
        writeOutbox(readOutbox().filter((item) => item.id !== next.id));
        sent += 1;
      } catch (err) {
        if (isNetwork(err)) break;
        writeOutbox(readOutbox().filter((item) => item.id !== next.id));
        error = err instanceof Error ? err.message : "One saved action could not be sent.";
        break;
      }
    }
  } finally {
    flushing = false;
    emit();
  }
  return { sent, left: readOutbox().length, error };
}

export function restoreQueryCache(set: (key: readonly unknown[], data: unknown, updated: number) => void) {
  if (typeof localStorage === "undefined") return;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return;
    const entries = JSON.parse(raw) as CacheEntry[];
    if (!Array.isArray(entries)) return;
    for (const entry of entries) {
      if (!Array.isArray(entry.key) || !KEEP.has(String(entry.key[0]))) continue;
      set(entry.key, entry.data, entry.updated);
    }
  } catch {
    /* ignore a damaged cache */
  }
}

export function persistQueryCache(entries: CacheEntry[]) {
  if (typeof localStorage === "undefined") return;
  const kept = entries.filter((entry) => entry.data !== undefined && KEEP.has(String(entry.key[0]))).slice(0, 40);
  memory = kept;
  try {
    const json = JSON.stringify(kept);
    if (json.length > 1_500_000) return;
    localStorage.setItem(CACHE_KEY, json);
  } catch {
    /* storage full */
  }
}

export function withCache<T>(key: readonly unknown[], load: () => Promise<T>) {
  return {
    queryKey: key,
    queryFn: async () => {
      try {
        return await load();
      } catch (err) {
        const cached = readCached<T>(key);
        if (cached !== undefined) return cached;
        throw err;
      }
    },
    initialData: () => readCached<T>(key),
    initialDataUpdatedAt: () => readCachedAt(key),
  };
}

export const SAVED_ON_PHONE = "Saved on this phone. It sends when you are back online.";
