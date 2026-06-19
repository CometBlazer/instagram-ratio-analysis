// On-device snapshot history for the "not following you back" list.
//
// Snapshots are persisted to localStorage so a user can save a list today and,
// after re-exporting their data later, see who newly appeared. The store is
// exposed through the useSyncExternalStore contract so React components can read
// it without hydration mismatches.

export interface Snapshot {
  id: string;
  savedAt: number;
  list: string[];
}

const STORAGE_KEY = "ig-ratio-snapshots-v1";
export const MAX_SNAPSHOTS = 20;

const EMPTY: Snapshot[] = [];
let cache: Snapshot[] | null = null;
const subscribers = new Set<() => void>();

function load(): Snapshot[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    return parsed.filter(
      (s): s is Snapshot =>
        s &&
        typeof s.id === "string" &&
        typeof s.savedAt === "number" &&
        Array.isArray(s.list)
    );
  } catch {
    return EMPTY;
  }
}

function persist(snapshots: Snapshot[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshots));
  } catch {
    // Storage may be unavailable or full (e.g. private mode); ignore.
  }
}

export function subscribeSnapshots(callback: () => void): () => void {
  subscribers.add(callback);
  return () => {
    subscribers.delete(callback);
  };
}

/** Client snapshot reader for useSyncExternalStore. */
export function getSnapshots(): Snapshot[] {
  if (cache === null) cache = load();
  return cache;
}

/** Server snapshot reader for useSyncExternalStore (no localStorage on the server). */
export function getServerSnapshots(): Snapshot[] {
  return EMPTY;
}

export function setSnapshots(next: Snapshot[]) {
  cache = next;
  persist(next);
  subscribers.forEach((callback) => callback());
}

export function createSnapshot(list: string[]): Snapshot {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    savedAt: Date.now(),
    list,
  };
}

export function formatTimestamp(ms: number): string {
  return new Date(ms).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
