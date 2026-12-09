# Warlog

A competitive Clash of Clans esports hub: live war scoreboards, upcoming matches and results, Elo power rankings, team and player directories, free agents, tournaments and news. Built with Next.js 16 (App Router), Drizzle ORM and Postgres.

"Warlog" is a working name. Not affiliated with or endorsed by Supercell.

## What's in it

| Page | What it shows |
| --- | --- |
| `/` | Featured live war (stars, destruction, base-by-base stars), next matches, latest results, top 8, news, live and upcoming events |
| `/matches` | Upcoming wars grouped by day, and results |
| `/rankings` | Elo, earnings, season points and monthly points |
| `/teams`, `/teams/[slug]` | Team directory with search and region filter; team page with roster, record, titles and matches |
| `/players` | Player and account-tag directory |
| `/free-agents` | Listings plus a public form; new posts wait for admin approval |
| `/events`, `/events/[slug]` | Tournaments; Live / Upcoming / Completed is worked out from the dates |
| `/news`, `/news/[slug]` | Posts; a future publish time schedules a post |
| `/bot` | Planned Discord bot commands |
| `/api/rankings`, `/api/matches`, `/api/events` | Public JSON for a Discord bot or other sites |
| `/admin` | Password-protected area to manage everything above |

### Elo

Every ranked match marked **Final** updates both teams' Elo (K = 32, stars decide, destruction breaks ties, exact ties count as a draw). Editing or deleting a final match first undoes its earlier change. The weekly ▲/▼ on rankings is the sum of Elo changes from wars in the last 7 days.

## Run it locally

```bash
npm install
cp .env.example .env          # set DATABASE_URL and ADMIN_PASSWORD
npm run db:migrate            # create tables
npm run db:seed               # optional sample data (npm run db:seed -- --reset to wipe and reseed)
npm run dev                   # http://localhost:3000, admin at /admin
```

`npm test` runs the Elo unit tests. `npm run typecheck` runs TypeScript.

## Deploy (Vercel + Neon, both have free tiers)

1. Push this repo to GitHub and import it at vercel.com/new.
2. In the Vercel project, add a Postgres database from **Storage → Neon** (or paste any Postgres URL from Supabase or Railway). It sets `DATABASE_URL`.
3. Add `ADMIN_PASSWORD` under **Settings → Environment Variables**. Use a long random string.
4. From your machine, with the production `DATABASE_URL` in `.env`, run `npm run db:migrate` once (and `npm run db:seed` if you want the sample data).
5. Redeploy. Sign in at `/admin` and replace the sample data with real teams and events.

After changing `lib/schema.ts`, run `npm run db:generate` to create a migration, then `npm run db:migrate`.

## Project layout

```
app/            pages, admin area, server actions, JSON API
components/     shared UI (crest, scoreboard, match rows, admin helpers)
lib/schema.ts   database tables
lib/queries.ts  read queries
lib/results.ts  saving matches and applying Elo
lib/elo.ts      Elo maths (with tests)
scripts/seed.ts sample data
drizzle/        SQL migrations
```
