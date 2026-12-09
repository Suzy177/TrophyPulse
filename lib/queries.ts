import 'server-only'
import { and, asc, desc, eq, gte, inArray, or, sql } from 'drizzle-orm'
import { connection } from 'next/server'
import { db } from './db'
import { events, freeAgents, matches, news, players, teams, type Match, type Team } from './schema'

export type MatchView = Match & { a: Team; b: Team; eventName: string | null; eventSlug: string | null }

/** Marks the render as per-request (data changes often) and returns all teams ranked by Elo. */
export async function getTeams() {
  await connection()
  return db.select().from(teams).orderBy(desc(teams.elo), asc(teams.name))
}

export async function getTeamContext() {
  const all = await getTeams()
  const byId = new Map(all.map(t => [t.id, t]))
  const rank = new Map(all.map((t, i) => [t.id, i + 1]))
  return { all, byId, rank }
}

/** Elo gained or lost in ranked wars that started in the last 7 days. */
export async function getWeekChange() {
  const since = new Date(Date.now() - 7 * 864e5).toISOString()
  const rows = await db.execute<{ team_id: number; delta: number }>(sql`
    select team_id, sum(delta)::int as delta from (
      select team_a_id as team_id, elo_delta_a as delta from matches where status = 'final' and elo_delta_a is not null and starts_at >= ${since}::timestamptz
      union all
      select team_b_id, elo_delta_b from matches where status = 'final' and elo_delta_b is not null and starts_at >= ${since}::timestamptz
    ) d group by team_id`)
  return new Map(rows.map(r => [Number(r.team_id), Number(r.delta)]))
}

async function hydrate(rows: Match[]): Promise<MatchView[]> {
  if (!rows.length) return []
  const teamIds = [...new Set(rows.flatMap(m => [m.teamAId, m.teamBId]))]
  const eventIds = [...new Set(rows.map(m => m.eventId).filter((x): x is number => x != null))]
  const [ts, es] = await Promise.all([
    db.select().from(teams).where(inArray(teams.id, teamIds)),
    eventIds.length ? db.select({ id: events.id, name: events.name, slug: events.slug }).from(events).where(inArray(events.id, eventIds)) : Promise.resolve([]),
  ])
  const tm = new Map(ts.map(t => [t.id, t]))
  const em = new Map(es.map(e => [e.id, e]))
  return rows.map(m => ({ ...m, a: tm.get(m.teamAId)!, b: tm.get(m.teamBId)!, eventName: em.get(m.eventId!)?.name ?? null, eventSlug: em.get(m.eventId!)?.slug ?? null }))
}

export async function getUpcoming(limit = 50) {
  await connection()
  return hydrate(await db.select().from(matches).where(eq(matches.status, 'scheduled')).orderBy(asc(matches.startsAt)).limit(limit))
}

export async function getResults(limit = 50) {
  await connection()
  return hydrate(await db.select().from(matches).where(eq(matches.status, 'final')).orderBy(desc(matches.startsAt)).limit(limit))
}

export async function getLive() {
  await connection()
  return hydrate(await db.select().from(matches).where(eq(matches.status, 'live')).orderBy(desc(matches.featured), asc(matches.startsAt)))
}

export async function getTeamMatches(teamId: number) {
  return hydrate(await db.select().from(matches).where(or(eq(matches.teamAId, teamId), eq(matches.teamBId, teamId))).orderBy(desc(matches.startsAt)).limit(30))
}

export async function getEventMatches(eventId: number) {
  return hydrate(await db.select().from(matches).where(eq(matches.eventId, eventId)).orderBy(desc(matches.startsAt)))
}

export async function getAllMatches() {
  await connection()
  return hydrate(await db.select().from(matches).orderBy(desc(matches.startsAt)).limit(300))
}

export async function getEvents() {
  await connection()
  return db.select().from(events).orderBy(asc(events.startDate))
}

export async function getPlayers() {
  await connection()
  return db.select().from(players).orderBy(asc(players.teamId), asc(players.id))
}

export async function getFreeAgents(onlyApproved = true) {
  await connection()
  return db.select().from(freeAgents).where(onlyApproved ? eq(freeAgents.approved, true) : undefined).orderBy(desc(freeAgents.createdAt))
}

export async function getNews(limit = 50) {
  await connection()
  return db.select().from(news).where(gte(sql`now()`, news.publishedAt)).orderBy(desc(news.publishedAt)).limit(limit)
}

export async function getNewsItem(slug: string) {
  await connection()
  const [n] = await db.select().from(news).where(and(eq(news.slug, slug), gte(sql`now()`, news.publishedAt)))
  return n
}
