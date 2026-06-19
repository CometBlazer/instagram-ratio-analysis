import { useCallback, useMemo, useState } from "react";
import { AccountPill } from "@/components/AccountPill";

interface DiffSectionProps {
  title: string;
  subtitle: string;
  items: string[];
  accent: "a" | "b";
}

/**
 * A card listing one side of the follower/following diff. Each account can be
 * ticked off (e.g. after reviewing it), with an option to hide ticked rows.
 */
export function DiffSection({ title, subtitle, items, accent }: DiffSectionProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [hideChecked, setHideChecked] = useState(false);

  const toggle = useCallback((username: string) => {
    setChecked((prev) => ({ ...prev, [username]: !prev[username] }));
  }, []);

  const visible = useMemo(
    () => (hideChecked ? items.filter((u) => !checked[u]) : items),
    [items, checked, hideChecked]
  );

  const checkedCount = useMemo(
    () => items.filter((u) => checked[u]).length,
    [items, checked]
  );

  if (!items.length) return null;

  return (
    <div className={`diff-card diff-${accent}`}>
      <div className="diff-header">
        <div className="diff-header-top">
          <h3 className="diff-title">{title}</h3>
          <span className="diff-count">{items.length}</span>
        </div>
        <span className="diff-sub">{subtitle}</span>
        <div className="diff-filter">
          <label className="filter-toggle">
            <input
              type="checkbox"
              checked={hideChecked}
              onChange={(e) => setHideChecked(e.target.checked)}
            />
            <span className="filter-toggle-text">
              Hide ticked ({checkedCount} ticked)
            </span>
          </label>
        </div>
      </div>
      <div className="row-list">
        {visible.map((u) => (
          <div key={u} className={`account-row ${checked[u] ? "checked" : ""}`}>
            <AccountPill username={u} highlight />
            <label className="row-checkbox">
              <input
                type="checkbox"
                checked={!!checked[u]}
                onChange={() => toggle(u)}
                aria-label={`Mark ${u}`}
              />
              <span className="checkbox-custom" />
            </label>
          </div>
        ))}
        {visible.length === 0 && (
          <div className="empty-filter">All items are ticked.</div>
        )}
      </div>
    </div>
  );
}
