# WordMaze Daily

React + TypeScript web app for a daily directed word-graph puzzle.

## Game Premise

- Every player gets the same puzzle each day.
- Start in the top-left area of the grid and follow connected words.
- You progress by clicking the last letter (endpoint) of the next valid word.
- Only one path leads to the goal in the bottom-right corner.
- Wrong branches are dead ends.
- Completion time and streak are tracked for signed-in users.
- Daily leaderboard shows best times.

## Tech Stack

- Frontend: React 19 + Vite + TypeScript
- Auth + DB: Supabase
- Hosting: Vercel
- Ads: Google AdSense slots (placeholder IDs in code)

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Add environment variables:

```bash
cp .env.example .env.local
```

3. Fill `.env.local`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

4. Run dev server:

```bash
npm run dev
```

## Supabase Setup

1. Create a Supabase project.
2. In SQL Editor, run [supabase/schema.sql](supabase/schema.sql).
3. Seed a daily puzzle by running [supabase/seed_sample_puzzle.sql](supabase/seed_sample_puzzle.sql).
4. In Auth settings:
- Enable Email OTP / Magic Link.
- Set site URL to your Vercel domain.

### Data Model

- `profiles`: display name + streak info.
- `daily_puzzles`: one puzzle JSON per day (`date_key`).
- `puzzle_runs`: each user best time per day.

## Puzzle Authoring

Puzzle JSON must match the `DailyPuzzle` type in [src/types/game.ts](src/types/game.ts).

Core fields:

- `size`: grid dimension (supports flexible sizes).
- `words`: each word has exact `cells` coordinates and `nextWordIds` branches.
- `correctPath`: the only winning chain.
- `goalCell`: expected finish coordinate.

If no puzzle exists in Supabase for today, the app falls back to sample puzzles in [src/lib/puzzleSamples.ts](src/lib/puzzleSamples.ts).

## Ads Support

- Ad slots are rendered via [src/components/AdSlot.tsx](src/components/AdSlot.tsx).
- Replace `ca-pub-xxxxxxxxxxxxxxxx` and slot IDs with your real AdSense values in [index.html](index.html) and [src/App.tsx](src/App.tsx).

## Deploy To Vercel

1. Push project to GitHub.
2. Import repo into Vercel.
3. Add environment variables in Vercel Project Settings:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
4. Deploy.

`vercel.json` already includes SPA rewrite support.

## Push To GitHub

Run from project root:

```bash
git init
git add .
git commit -m "Initial WordMaze app"
git branch -M main
git remote add origin https://github.com/<your-user>/<your-repo>.git
git push -u origin main
```

## Scripts

- `npm run dev` - start local dev server
- `npm run build` - type-check + production build
- `npm run preview` - preview production build
