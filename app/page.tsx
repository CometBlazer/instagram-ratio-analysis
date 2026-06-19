"use client";
import { useMemo, useState } from "react";
import { analyzeFollowers, parseFollowers, parseFollowing } from "@/lib/instagram";
import { DiffSection } from "@/components/DiffSection";
import { JsonInput } from "@/components/JsonInput";
import { ListColumn } from "@/components/ListColumn";
import { SnapshotComparison } from "@/components/SnapshotComparison";

export default function InstagramAnalyzer() {
  const [followersRaw, setFollowersRaw] = useState("");
  const [followingRaw, setFollowingRaw] = useState("");

  const followers = useMemo(
    () => (followersRaw.trim() ? parseFollowers(followersRaw) : null),
    [followersRaw]
  );
  const following = useMemo(
    () => (followingRaw.trim() ? parseFollowing(followingRaw) : null),
    [followingRaw]
  );

  const followersErr =
    followersRaw.trim() && !followers ? "Invalid JSON or unexpected format." : null;
  const followingErr =
    followingRaw.trim() && !following ? "Invalid JSON or unexpected format." : null;

  const analysis = useMemo(
    () => (followers && following ? analyzeFollowers(followers, following) : null),
    [followers, following]
  );

  return (
    <div className="page">
      <header className="hero">
        <p className="hero-eyebrow">Instagram · Data Tool</p>
        <h1 className="hero-title">Follower<br />Analyzer</h1>
        <p className="hero-sub">
          Paste your exported Instagram JSON files below to see who follows you, who you follow, and where the gaps are.
        </p>
      </header>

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

      {followers && following && (
        <section className="list-section">
          <div className="list-header">
            <span className="list-title">Full Lists</span>
          </div>
          <div className="list-cols">
            <ListColumn label="Followers" dotClass="dot-a" items={followers} />
            <ListColumn label="Following" dotClass="dot-b" items={following} />
          </div>
        </section>
      )}

      <section className="results-section">
        {analysis ? (
          <>
            <div className="results-header">
              <p className="results-eyebrow">Analysis</p>
              <h2 className="results-title">Breakdown</h2>
            </div>

            <div className="stats-row">
              <div className="stat-chip chip-a">
                <strong>{analysis.notFollowingBack.length.toLocaleString()}</strong>
                followers you don&apos;t follow back
              </div>
              <div className="stat-chip chip-b">
                <strong>{analysis.notFollowedBack.length.toLocaleString()}</strong>
                you follow who don&apos;t follow back
              </div>
              <div className="stat-chip chip-m">
                <strong>{analysis.mutuals.length.toLocaleString()}</strong>
                mutuals
              </div>
            </div>

            <SnapshotComparison current={analysis.notFollowedBack} />

            <div className="diff-row">
              <DiffSection
                title="They follow you"
                subtitle="but you don't follow them back"
                items={analysis.notFollowingBack}
                accent="a"
              />
              <DiffSection
                title="You follow them"
                subtitle="but they don't follow you back"
                items={analysis.notFollowedBack}
                accent="b"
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
  );
}
