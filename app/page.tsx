"use client";
import { useState, useMemo, useCallback } from "react";

// ─── helpers ──────────────────────────────────────────────────────────────────
function parseFollowers(raw: string): string[] | null {
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return null;
    return arr.map((item: { string_list_data?: { value?: string }[] }) =>
      item?.string_list_data?.[0]?.value
    ).filter((v): v is string => Boolean(v));
  } catch {
    return null;
  }
}

function parseFollowing(raw: string): string[] | null {
  try {
    const obj = JSON.parse(raw);
    // { relationships_following: [...] }  OR plain array
    const arr: { title?: string; string_list_data?: { value?: string }[] }[] =
      obj?.relationships_following ?? (Array.isArray(obj) ? obj : null);
    if (!arr) return null;
    return arr.map((item) =>
      item?.title || item?.string_list_data?.[0]?.value
    ).filter((v): v is string => Boolean(v));
  } catch {
    return null;
  }
}

// ─── sub-components ───────────────────────────────────────────────────────────
interface JsonInputProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error: string | null;
  count: number | null;
}
function JsonInput({ label, value, onChange, error, count }: JsonInputProps) {
  return (
    <div className="input-card">
      <div className="input-header">
        <span className="input-label">{label}</span>
        {count !== null && (
          <span className="input-count">{count.toLocaleString()} accounts</span>
        )}
      </div>
      <textarea
        className={`json-area ${error ? "error" : ""}`}
        placeholder={`Paste your ${label.toLowerCase()} JSON here…`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
      />
      {error && <p className="input-error">⚠ {error}</p>}
    </div>
  );
}

interface AccountPillProps {
  username: string;
  href?: string;
  highlight?: boolean;
}
function AccountPill({ username, href, highlight }: AccountPillProps) {
  return (
    <a
      className={`pill ${highlight ? "pill-highlight" : ""}`}
      href={href || `https://www.instagram.com/${username}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      @{username}
    </a>
  );
}

interface DiffSectionProps {
  title: string;
  subtitle: string;
  items: string[];
  accent: "a" | "b";
  storageKey: string;
}
function DiffSection({ title, subtitle, items, accent, storageKey }: DiffSectionProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [hideChecked, setHideChecked] = useState(false);

  const toggle = useCallback((username: string) => {
    setChecked((prev) => ({ ...prev, [username]: !prev[username] }));
  }, []);

  const visible = useMemo(() => {
    if (!hideChecked) return items;
    return items.filter((u) => !checked[u]);
  }, [items, checked, hideChecked]);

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
        {visible.map((u: string) => (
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

function CopyButton({ items }: { items: string[] }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(items.join("\n")).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }, [items]);
  return (
    <button className={`copy-btn ${copied ? "copied" : ""}`} onClick={handleCopy}>
      {copied ? "✓ Copied" : "Copy all"}
    </button>
  );
}

interface ListColProps {
  label: string;
  dotClass: string;
  items: string[];
}
function ListCol({ label, dotClass, items }: ListColProps) {
  return (
    <div className="list-col">
      <div className="list-col-head">
        <span className="list-col-label">
          <span className={`dot ${dotClass}`} /> {label}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="list-col-n">{items.length.toLocaleString()}</span>
          <CopyButton items={items} />
        </div>
      </div>
      <div className="list-scroll">
        {items.map((u: string) => (
          <div key={u} className="list-item">@{u}</div>
        ))}
      </div>
    </div>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────
export default function InstagramAnalyzer() {
  const [followersRaw, setFollowersRaw] = useState("");
  const [followingRaw, setFollowingRaw] = useState("");

  const followers = useMemo(() => (followersRaw.trim() ? parseFollowers(followersRaw) : null), [followersRaw]);
  const following = useMemo(() => (followingRaw.trim() ? parseFollowing(followingRaw) : null), [followingRaw]);

  const followersErr = followersRaw.trim() && !followers ? "Invalid JSON or unexpected format." : null;
  const followingErr = followingRaw.trim() && !following ? "Invalid JSON or unexpected format." : null;

  const followersSet = useMemo(() => new Set(followers ?? []), [followers]);
  const followingSet = useMemo(() => new Set(following ?? []), [following]);

  // Followers who you don't follow back
  const notFollowingBack = useMemo(
    () => (followers && following ? followers.filter((u) => !followingSet.has(u)) : []),
    [followers, following, followingSet]
  );

  // Following who don't follow you back
  const notFollowedBack = useMemo(
    () => (followers && following ? following.filter((u) => !followersSet.has(u)) : []),
    [followers, following, followersSet]
  );

  const ready = followers && following;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg: #0a0a0f;
          --surface: #111118;
          --border: rgba(255,255,255,0.07);
          --border-hover: rgba(255,255,255,0.15);
          --text: #f0f0f5;
          --muted: #888899;
          --accent-a: #e8476a;   /* followers */
          --accent-b: #4776e8;   /* following */
          --accent-warn: #f0a500;
          --pill-bg: rgba(255,255,255,0.05);
          --pill-bg-hover: rgba(255,255,255,0.1);
          --radius: 14px;
          --font-head: 'Syne', sans-serif;
          --font-mono: 'JetBrains Mono', monospace;
        }

        body { background: var(--bg); color: var(--text); font-family: var(--font-head); }

        /* scrollbar */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 3px; }

        /* layout */
        .page { min-height: 100vh; display: flex; flex-direction: column; }

        /* ── hero ── */
        .hero {
          padding: 64px 40px 48px;
          border-bottom: 1px solid var(--border);
          position: relative;
          overflow: hidden;
        }
        .hero::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse 60% 80% at 80% 20%, rgba(232,71,106,0.12), transparent),
                      radial-gradient(ellipse 50% 70% at 20% 80%, rgba(71,118,232,0.10), transparent);
          pointer-events: none;
        }
        .hero-eyebrow {
          font-family: var(--font-mono);
          font-size: 11px;
          letter-spacing: .18em;
          text-transform: uppercase;
          color: var(--muted);
          margin-bottom: 16px;
        }
        .hero-title {
          font-size: clamp(36px, 6vw, 72px);
          font-weight: 800;
          line-height: 1;
          letter-spacing: -0.03em;
          background: linear-gradient(135deg, #fff 40%, rgba(255,255,255,0.45));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 16px;
        }
        .hero-sub {
          color: var(--muted);
          font-family: var(--font-mono);
          font-size: 13px;
          max-width: 480px;
          line-height: 1.7;
        }

        /* ── inputs section ── */
        .inputs-section {
          padding: 40px 40px 0;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        @media (max-width: 700px) {
          .inputs-section { grid-template-columns: 1fr; padding: 24px 20px 0; }
          .hero { padding: 40px 20px 32px; }
          .results-section { padding: 24px 20px; }
          .diff-row { flex-direction: column; }
          .list-section { padding: 24px 20px 0; }
        }
        .input-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          transition: border-color .2s;
        }
        .input-card:focus-within { border-color: var(--border-hover); }
        .input-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .input-label {
          font-size: 13px;
          font-weight: 700;
          letter-spacing: .06em;
          text-transform: uppercase;
        }
        .input-count {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--muted);
          background: rgba(255,255,255,0.05);
          padding: 3px 8px;
          border-radius: 20px;
        }
        .json-area {
          background: rgba(0,0,0,0.3);
          border: 1px solid var(--border);
          border-radius: 8px;
          color: var(--text);
          font-family: var(--font-mono);
          font-size: 11.5px;
          line-height: 1.6;
          resize: vertical;
          min-height: 180px;
          padding: 14px;
          outline: none;
          transition: border-color .2s;
        }
        .json-area:focus { border-color: rgba(255,255,255,0.25); }
        .json-area.error { border-color: var(--accent-a); }
        .input-error {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--accent-a);
        }

        /* ── list section ── */
        .list-section {
          padding: 40px 40px 0;
        }
        .list-header {
          display: flex;
          align-items: baseline;
          gap: 12px;
          margin-bottom: 20px;
        }
        .list-title {
          font-size: 12px;
          font-weight: 700;
          letter-spacing: .12em;
          text-transform: uppercase;
          color: var(--muted);
        }
        .list-cols {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        @media (max-width: 700px) { .list-cols { grid-template-columns: 1fr; } }
        .list-col {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          overflow: hidden;
        }
        .list-col-head {
          padding: 14px 18px;
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .list-col-label {
          font-size: 13px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .dot {
          width: 8px; height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .dot-a { background: var(--accent-a); }
        .dot-b { background: var(--accent-b); }
        .list-col-n {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--muted);
        }
        .list-scroll {
          max-height: 420px;
          overflow-y: auto;
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .list-item {
          display: block;
          font-family: var(--font-mono);
          font-size: 13px;
          color: var(--text);
          padding: 10px 12px;
          border-radius: 6px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          user-select: text;
          line-height: 1.6;
          min-height: 36px;
        }
        .list-item:hover {
          background: rgba(255,255,255,0.04);
        }

        /* ── results / diff ── */
        .results-section {
          padding: 40px 40px 60px;
        }
        .results-header {
          margin-bottom: 24px;
        }
        .results-eyebrow {
          font-family: var(--font-mono);
          font-size: 11px;
          letter-spacing: .15em;
          text-transform: uppercase;
          color: var(--muted);
          margin-bottom: 8px;
        }
        .results-title {
          font-size: 26px;
          font-weight: 800;
          letter-spacing: -0.02em;
        }
        .diff-row {
          display: flex;
          gap: 20px;
          align-items: flex-start;
        }
        .diff-card {
          flex: 1;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          overflow: hidden;
        }
        .diff-a { border-top: 3px solid var(--accent-a); }
        .diff-b { border-top: 3px solid var(--accent-b); }
        .diff-header {
          padding: 18px 20px;
          border-bottom: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .diff-header-top {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .diff-title {
          font-size: 14px;
          font-weight: 700;
          flex: 1;
        }
        .diff-sub {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--muted);
        }
        .diff-count {
          font-family: var(--font-mono);
          font-size: 18px;
          font-weight: 700;
          min-width: 40px;
          text-align: right;
        }
        .diff-a .diff-count { color: var(--accent-a); }
        .diff-b .diff-count { color: var(--accent-b); }

        /* ── filter toggle ── */
        .diff-filter {
          padding-top: 8px;
          border-top: 1px solid var(--border);
        }
        .filter-toggle {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--muted);
          user-select: none;
          transition: color .15s;
        }
        .filter-toggle:hover { color: var(--text); }
        .filter-toggle input {
          appearance: none;
          -webkit-appearance: none;
          width: 14px;
          height: 14px;
          border: 1.5px solid rgba(255,255,255,0.25);
          border-radius: 3px;
          background: transparent;
          cursor: pointer;
          position: relative;
          flex-shrink: 0;
          transition: all .15s;
        }
        .filter-toggle input:checked {
          background: var(--text);
          border-color: var(--text);
        }
        .filter-toggle input:checked::after {
          content: '';
          position: absolute;
          left: 3px;
          top: 0px;
          width: 5px;
          height: 9px;
          border: solid var(--bg);
          border-width: 0 2px 2px 0;
          transform: rotate(45deg);
        }

        /* ── row list (one chip per row + checkbox) ── */
        .row-list {
          padding: 8px;
          max-height: 600px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .account-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 6px 10px;
          border-radius: 8px;
          transition: background .15s;
          position: relative;
        }
        .account-row:hover {
          background: rgba(255,255,255,0.03);
        }
        /* strike-through line across the whole row when checked */
        .account-row.checked .pill {
          text-decoration: line-through;
          text-decoration-thickness: 1.5px;
          opacity: 0.45;
        }
        .account-row.checked::after {
          content: '';
          position: absolute;
          left: 10px;
          right: 10px;
          top: 50%;
          height: 1.5px;
          background: rgba(255,255,255,0.35);
          pointer-events: none;
          transform: translateY(-50%);
        }
        .account-row.checked {
          opacity: 0.65;
        }
        .row-checkbox {
          display: inline-flex;
          align-items: center;
          cursor: pointer;
          flex-shrink: 0;
        }
        .row-checkbox input {
          position: absolute;
          opacity: 0;
          pointer-events: none;
        }
        .checkbox-custom {
          width: 18px;
          height: 18px;
          border: 1.5px solid rgba(255,255,255,0.25);
          border-radius: 4px;
          background: transparent;
          display: inline-block;
          position: relative;
          transition: all .15s;
        }
        .row-checkbox:hover .checkbox-custom {
          border-color: rgba(255,255,255,0.5);
        }
        .diff-a .row-checkbox input:checked + .checkbox-custom {
          background: var(--accent-a);
          border-color: var(--accent-a);
        }
        .diff-b .row-checkbox input:checked + .checkbox-custom {
          background: var(--accent-b);
          border-color: var(--accent-b);
        }
        .row-checkbox input:checked + .checkbox-custom::after {
          content: '';
          position: absolute;
          left: 5px;
          top: 1px;
          width: 5px;
          height: 10px;
          border: solid white;
          border-width: 0 2px 2px 0;
          transform: rotate(45deg);
        }

        .empty-filter {
          padding: 24px;
          text-align: center;
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--muted);
        }

        .pill {
          display: inline-block;
          font-family: var(--font-mono);
          font-size: 12px;
          padding: 5px 10px;
          border-radius: 20px;
          text-decoration: none;
          background: var(--pill-bg);
          color: var(--muted);
          transition: background .15s, color .15s;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 100%;
        }
        .pill:hover { background: var(--pill-bg-hover); color: var(--text); }
        .diff-a .pill-highlight { background: rgba(232,71,106,0.12); color: #ef8097; }
        .diff-a .pill-highlight:hover { background: rgba(232,71,106,0.22); color: #f9b0bc; }
        .diff-b .pill-highlight { background: rgba(71,118,232,0.12); color: #7ea3f0; }
        .diff-b .pill-highlight:hover { background: rgba(71,118,232,0.22); color: #a5bcf7; }

        /* ── empty / placeholder ── */
        .placeholder {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 160px;
          color: rgba(255,255,255,0.12);
          font-family: var(--font-mono);
          font-size: 12px;
          letter-spacing: .05em;
        }

        /* ── stat chips ── */
        .stats-row {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 28px;
        }
        .stat-chip {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 14px 18px;
          font-family: var(--font-mono);
          font-size: 12px;
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .stat-chip strong {
          font-size: 26px;
          font-weight: 700;
          line-height: 1;
          min-width: 60px;
          flex-shrink: 0;
        }
        .chip-a { border-left: 3px solid var(--accent-a); }
        .chip-b { border-left: 3px solid var(--accent-b); }
        .chip-m { border-left: 3px solid #50d890; }
        .chip-a strong { color: var(--accent-a); }
        .chip-b strong { color: var(--accent-b); }
        .chip-m strong { color: #50d890; }

        /* ── copy button ── */
        .copy-btn {
          background: rgba(255,255,255,0.06);
          border: 1px solid var(--border);
          border-radius: 6px;
          color: var(--muted);
          font-family: var(--font-mono);
          font-size: 10px;
          padding: 4px 10px;
          cursor: pointer;
          transition: background .15s, color .15s, border-color .15s;
          white-space: nowrap;
        }
        .copy-btn:hover { background: rgba(255,255,255,0.12); color: var(--text); border-color: var(--border-hover); }
        .copy-btn.copied { background: rgba(80,216,144,0.15); color: #50d890; border-color: rgba(80,216,144,0.3); }
      `}</style>

      <div className="page">
        {/* ── hero ── */}
        <header className="hero">
          <p className="hero-eyebrow">Instagram · Data Tool</p>
          <h1 className="hero-title">Follower<br />Analyzer</h1>
          <p className="hero-sub">
            Paste your exported Instagram JSON files below to see who follows you, who you follow, and where the gaps are.
          </p>
        </header>

        {/* ── inputs ── */}
        <section className="inputs-section">
          <JsonInput
            label="Followers"
            value={followersRaw}
            onChange={setFollowersRaw}
            error={followersErr}
            count={followers ? followers.length : null}
          />
          <JsonInput
            label="Following"
            value={followingRaw}
            onChange={setFollowingRaw}
            error={followingErr}
            count={following ? following.length : null}
          />
        </section>

        {/* ── side-by-side list ── */}
        {ready && (
          <section className="list-section">
            <div className="list-header">
              <span className="list-title">Full Lists</span>
            </div>
            <div className="list-cols">
              <ListCol label="Followers" dotClass="dot-a" items={followers} />
              <ListCol label="Following" dotClass="dot-b" items={following} />
            </div>
          </section>
        )}

        {/* ── diff analysis ── */}
        <section className="results-section">
          {ready ? (
            <>
              <div className="results-header">
                <p className="results-eyebrow">Analysis</p>
                <h2 className="results-title">Breakdown</h2>
              </div>

              {/* stats row */}
              <div className="stats-row">
                <div className="stat-chip chip-a">
                  <strong>{notFollowingBack.length.toLocaleString()}</strong>
                  followers you don&apos;t follow back
                </div>
                <div className="stat-chip chip-b">
                  <strong>{notFollowedBack.length.toLocaleString()}</strong>
                  you follow who don&apos;t follow back
                </div>
                <div className="stat-chip chip-m">
                  <strong>
                    {(followers.filter((u: string) => followingSet.has(u)).length).toLocaleString()}
                  </strong>
                  mutuals
                </div>
              </div>

              <div className="diff-row">
                <DiffSection
                  title="They follow you"
                  subtitle="but you don't follow them back"
                  items={notFollowingBack}
                  accent="a"
                  storageKey="notFollowingBack"
                />
                <DiffSection
                  title="You follow them"
                  subtitle="but they don't follow you back"
                  items={notFollowedBack}
                  accent="b"
                  storageKey="notFollowedBack"
                />
              </div>
            </>
          ) : (
            <div className="placeholder">
              paste both JSON files above to see your analysis ↑
            </div>
          )}
        </section>
      </div>
    </>
  );
}