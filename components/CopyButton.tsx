import { useCallback, useState } from "react";

/** Copies the given usernames (newline-separated) to the clipboard. */
export function CopyButton({ items }: { items: string[] }) {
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
