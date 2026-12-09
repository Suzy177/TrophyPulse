# TrophyPulse

A competitive Clash of Clans esports hub: live war scoreboards, upcoming matches and results, Elo power rankings, team and player directories, free agents, tournaments and news. Built with Next.js 16 (App Router), Drizzle ORM and Postgres.

Not affiliated with or endorsed by Supercell.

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
cp .env.example .env          # set DATABASE_URL (uncomment it) and ADMIN_PASSWORD
npm run db:migrate            # create tables
npm run db:seed               # optional sample data (npm run db:seed -- --reset to wipe and reseed)
npm run dev                   # http://localhost:3000, admin at /admin
```

`npm test` runs the Elo unit tests. `npm run typecheck` runs TypeScript.

## Host it on your own server (VPS) with Docker

`docker-compose.yml` runs three containers: the site, a Postgres database, and Caddy, which serves HTTPS and renews the certificate by itself. Database migrations run automatically every time the site starts.

**1. Point the domain at the server** (GoDaddy: My Products → your domain → DNS → Manage DNS)

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | your VPS IPv4 address |
| CNAME | `www` | `stathut.in` |

Delete any other `A` record for `@` (GoDaddy often adds a "Parked" one). For a subdomain instead, add one `A` record with that name, for example `clash`.

**2. On the server** (Ubuntu or Debian, logged in as root over SSH)

```bash
curl -fsSL https://get.docker.com | sh
git clone https://github.com/Suzy177/trophypulse.git
cd trophypulse
cp .env.example .env
nano .env        # set DOMAIN and two long random passwords, then Ctrl+O, Enter, Ctrl+X
docker compose up -d --build
```

Optional sample data: `docker compose exec app npx tsx scripts/seed.ts`

Open `https://your-domain/admin` and sign in with `ADMIN_PASSWORD`.

**Updating** after new code is pushed: `cd trophypulse && git pull && docker compose up -d --build`

**Logs**: `docker compose logs -f app` · **Database backup**: `docker compose exec db pg_dump -U trophypulse trophypulse > backup.sql`

If HTTPS doesn't come up, check that ports 80 and 443 are open (`ufw allow 80,443/tcp` if you use ufw) and that the DNS records point at the server (`docker compose logs caddy`).

## Or deploy on Vercel + Neon

Import the repo at vercel.com/new, add a Neon database from **Storage** (it sets `DATABASE_URL`), set `ADMIN_PASSWORD`, run `npm run db:migrate` once against that database, and add your domain under **Settings → Domains**.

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
