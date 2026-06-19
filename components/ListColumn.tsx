import { CopyButton } from "@/components/CopyButton";

interface ListColumnProps {
  label: string;
  dotClass: string;
  items: string[];
}

/** Scrollable column listing one full set of usernames with a copy action. */
export function ListColumn({ label, dotClass, items }: ListColumnProps) {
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
        {items.map((user) => (
          <div key={user} className="list-item">@{user}</div>
        ))}
      </div>
    </div>
  );
}
