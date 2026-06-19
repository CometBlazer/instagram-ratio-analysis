// Parsing and comparison logic for Instagram's data-export JSON.
//
// Instagram exports "followers" and "following" in slightly different shapes, so
// each file has its own parser. Both reduce to a flat list of usernames, which
// the rest of the app compares as plain sets.

interface InstagramEntry {
  title?: string;
  string_list_data?: { value?: string }[];
}

/**
 * Extract usernames from an exported `followers_*.json` file.
 * Returns `null` when the input is not valid JSON or has an unexpected shape.
 */
export function parseFollowers(raw: string): string[] | null {
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return null;
    return data
      .map((entry: InstagramEntry) => entry?.string_list_data?.[0]?.value)
      .filter((value): value is string => Boolean(value));
  } catch {
    return null;
  }
}

/**
 * Extract usernames from an exported `following.json` file.
 * Newer exports wrap the list in `relationships_following`; older ones use a
 * plain array. Returns `null` for invalid or unexpected input.
 */
export function parseFollowing(raw: string): string[] | null {
  try {
    const data = JSON.parse(raw);
    const entries: InstagramEntry[] | null =
      data?.relationships_following ?? (Array.isArray(data) ? data : null);
    if (!entries) return null;
    return entries
      .map((entry) => entry?.title || entry?.string_list_data?.[0]?.value)
      .filter((value): value is string => Boolean(value));
  } catch {
    return null;
  }
}

export interface FollowerAnalysis {
  /** They follow you, but you don't follow them back. */
  notFollowingBack: string[];
  /** You follow them, but they don't follow you back. */
  notFollowedBack: string[];
  /** Accounts you and the other person both follow. */
  mutuals: string[];
}

/** Compare follower and following lists into the three relationship buckets. */
export function analyzeFollowers(
  followers: string[],
  following: string[]
): FollowerAnalysis {
  const followerSet = new Set(followers);
  const followingSet = new Set(following);
  return {
    notFollowingBack: followers.filter((user) => !followingSet.has(user)),
    notFollowedBack: following.filter((user) => !followerSet.has(user)),
    mutuals: followers.filter((user) => followingSet.has(user)),
  };
}
