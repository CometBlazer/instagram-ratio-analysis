# Instagram Follower Analyzer

A small Next.js tool that compares your exported Instagram **followers** and **following** lists to show who doesn't follow you back, who you don't follow back, and your mutuals. Everything runs in the browser — your data is never uploaded.

> Demo coming soon.

## Features

- Paste the JSON files from an Instagram data export and get an instant breakdown.
- See three buckets: followers you don't follow back, accounts that don't follow you back, and mutuals.
- Tick off accounts as you review them, and optionally hide the ones you've handled.
- **Snapshot history:** save the "not following you back" list on-device, then compare a later export against it to see exactly who newly appeared.
- Copy any list to the clipboard, or open a profile directly from a username.

## Tech Stack

- [Next.js](https://nextjs.org/) (App Router) + React
- TypeScript
- Plain CSS with `next/font` (Syne + JetBrains Mono)
- Browser `localStorage` for snapshot history — no backend, no database

## Getting Started

### Prerequisites

- Node.js 18.18+ (or 20+) and npm

### Installation

```bash
git clone <repo-url>
cd instagram-ratio-analysis
npm install
```

### Running Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Other scripts:

```bash
npm run lint    # ESLint
npm run build   # production build
npm start       # serve the production build
```

## Usage

1. In Instagram, request a data export (**Settings → Accounts Center → Your information and permissions → Download your information**) and choose JSON format.
2. From the export, open `followers_1.json` and `following.json`.
3. Paste each file's contents into the matching box in the app.
4. Review the breakdown. To track changes over time, click **Save snapshot**; on a future export, the app highlights anyone who newly stopped following you back.

## Project Structure

```text
.
├── app/
│   ├── layout.tsx      # Root layout, fonts, metadata
│   ├── page.tsx        # Main page: input, analysis, results
│   └── globals.css     # All styles
├── components/         # Presentational + interactive UI pieces
├── lib/
│   ├── instagram.ts    # JSON parsing and follower/following comparison
│   └── snapshots.ts    # localStorage-backed snapshot store
└── public/
```

## What I Learned

- Modeling the follower/following comparison as small, pure functions makes the core logic easy to read and test.
- Reading `localStorage` from React without hydration mismatches by using `useSyncExternalStore` instead of an effect.
- Splitting a single large page component into focused components and a `lib/` layer improves readability and reuse.

## Future Improvements

- Add automated tests for the parsing and comparison logic in `lib/`.
- Support direct file upload (and `.zip`) instead of copy-paste.
- Let users export the new-arrivals list, not just copy it.
- Deploy a public demo.

## License

Released under the [MIT License](LICENSE).
