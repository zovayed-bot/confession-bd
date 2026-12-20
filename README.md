# Confession BD

Anonymous confessions for Bangladesh — **no account needed to confess**.
নাম গোপন, কথা সত্য।

## Features
- Feed with category chips: Crush, Secret Love, Broken Heart, Funny, Life, Campus
- Write confession: category, optional nickname (default Anonymous), optional "to whom" hint (class/area — guidance says no full names), mood emoji, body
- Like (once per device), comments with nickname, search, Trending (most liked)
- Views counter 👁 on each card — increments once per session per confession when the card is viewed (IntersectionObserver + sessionStorage guard), via `increment_confession_views` RPC with update fallback
- Share (Web Share API / clipboard), report button
- Premium dark theme default + light toggle, Bangla/English mix UI, mobile-first
- Demo mode: 8 realistic Bangla-English mix seed confessions labeled as examples when env is missing or tables are empty/error

## Backend (Supabase, same project as Faceless)
1. Open Supabase SQL Editor for project `vmtutedidffcgfvampjo`.
2. Run `supabase/confession_schema.sql` (tables `confessions` incl. `views`, `confession_comments`, `confession_reports`, RLS, anon policies/grants, likes + views RPCs).
3. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` (anon public key only — never service role).

## Run / build
```bash
npm install
npm run dev
npm run build
```

## Deploy (Vercel, free)
1. Push this folder to a GitHub repo.
2. Vercel → New Project → import repo (framework: Vite, root: `./`).
3. Add env vars `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` before deploying.
4. Deploy. `vercel.json` handles SPA rewrites.

## Notes
- Likes/views use RPCs (`increment_confession_likes`, `increment_confession_views`) with a direct-update fallback.
- Moderation: reports land in `confession_reports`; delete harmful rows from Supabase Table Editor.
