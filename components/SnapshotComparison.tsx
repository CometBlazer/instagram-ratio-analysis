import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { AccountPill } from "@/components/AccountPill";
import { CopyButton } from "@/components/CopyButton";
import {
  MAX_SNAPSHOTS,
  Snapshot,
  createSnapshot,
  formatTimestamp,
  getServerSnapshots,
  getSnapshots,
  setSnapshots,
  subscribeSnapshots,
} from "@/lib/snapshots";

/**
 * Compares the current "not following you back" list against a saved snapshot
 * and surfaces only the people who newly appeared since then. Snapshots persist
 * in localStorage so previous versions survive across visits, all on-device.
 */
export function SnapshotComparison({ current }: { current: string[] }) {
  const snapshots = useSyncExternalStore(
    subscribeSnapshots,
    getSnapshots,
    getServerSnapshots
  );
  // An empty or stale selection falls back to the newest snapshot, so no effect
  // is needed to keep a default in sync as snapshots are added or removed.
  const [chosenId, setChosenId] = useState<string>("");
  const baseline = useMemo(
    () => snapshots.find((s) => s.id === chosenId) ?? snapshots[0] ?? null,
    [snapshots, chosenId]
  );

  const save = useCallback(() => {
    const snapshot = createSnapshot(current);
    setSnapshots([snapshot, ...snapshots].slice(0, MAX_SNAPSHOTS));
    setChosenId(snapshot.id);
  }, [current, snapshots]);

  const remove = useCallback(
    (id: string) => {
      const next = snapshots.filter((s) => s.id !== id);
      setSnapshots(next);
      setChosenId(next[0]?.id ?? "");
    },
    [snapshots]
  );

  const newArrivals = useMemo(() => {
    if (!baseline) return [];
    const previous = new Set(baseline.list);
    return current.filter((user) => !previous.has(user));
  }, [current, baseline]);

  return (
    <div className="snap-card">
      <div className="snap-head">
        <div>
          <h3 className="snap-title">Track new arrivals</h3>
          <span className="snap-sub">
            Newcomers to “you follow them but they don&apos;t follow you back”, vs a saved snapshot
          </span>
        </div>
        <button className="snap-save" onClick={save}>
          Save snapshot ({current.length})
        </button>
      </div>

      {snapshots.length === 0 ? (
        <div className="snap-empty">
          No snapshots yet. Save one now, then come back after re-exporting your data to see who
          newly stopped following you back.
        </div>
      ) : (
        <>
          <div className="snap-controls">
            <label className="snap-label">Compare against</label>
            <select
              className="snap-select"
              value={baseline?.id ?? ""}
              onChange={(e) => setChosenId(e.target.value)}
            >
              {snapshots.map((s: Snapshot) => (
                <option key={s.id} value={s.id}>
                  {formatTimestamp(s.savedAt)} · {s.list.length}
                </option>
              ))}
            </select>
            {baseline && (
              <button
                className="snap-delete"
                onClick={() => remove(baseline.id)}
                title="Delete this snapshot"
              >
                Delete
              </button>
            )}
          </div>

          <div className="snap-result">
            <div className="snap-result-head">
              <span className="snap-arrivals-n">{newArrivals.length}</span>
              <span className="snap-arrivals-label">
                new since {baseline ? formatTimestamp(baseline.savedAt) : "—"}
              </span>
              {newArrivals.length > 0 && <CopyButton items={newArrivals} />}
            </div>
            {newArrivals.length > 0 ? (
              <div className="row-list">
                {newArrivals.map((u) => (
                  <div key={u} className="account-row">
                    <AccountPill username={u} highlight />
                    <span className="snap-new-tag">NEW</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="snap-empty">
                Nobody new has appeared since this snapshot.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
