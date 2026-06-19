interface AccountPillProps {
  username: string;
  href?: string;
  highlight?: boolean;
}

/** A username chip that links to the account's Instagram profile. */
export function AccountPill({ username, href, highlight }: AccountPillProps) {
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
