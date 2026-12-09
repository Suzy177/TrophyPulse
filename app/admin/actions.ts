'use server'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { endSession, passwordMatches, requireAdmin, startSession } from '@/lib/auth'
import { deleteMatch, saveMatch } from '@/lib/results'
import { slugify } from '@/lib/format'
import { events, freeAgents, news, players, teams } from '@/lib/schema'

const s = (f: FormData, k: string) => String(f.get(k) ?? '').trim()
const opt = (f: FormData, k: string) => s(f, k) || null
const num = (f: FormData, k: string) => { const v = s(f, k); if (!v) return null; const n = Number(v); return Number.isFinite(n) ? n : null }
const int = (f: FormData, k: string) => { const n = num(f, k); return n == null ? null : Math.round(n) }
const id = (f: FormData) => int(f, 'id')
const bases = (f: FormData, k: string) => {
  const v = s(f, k)
  if (!v) return null
  return v.split(/[,\s]+/).filter(Boolean).slice(0, 10).map(x => (/^\d$/.test(x) ? Math.min(3, Number(x)) : null))
}
const done = (path: string) => { revalidatePath('/', 'layout'); redirect(path) }

export async function login(form: FormData) {
  if (!passwordMatches(s(form, 'password'))) redirect('/admin/login?error=1')
  await startSession()
  redirect('/admin')
}

export async function logout() {
  await endSession()
  redirect('/')
}

export async function saveTeam(form: FormData) {
  await requireAdmin()
  const name = s(form, 'name')
  const values = {
    name, slug: s(form, 'slug') || slugify(name), tag: s(form, 'tag').toUpperCase().slice(0, 4) || name.slice(0, 3).toUpperCase(),
    region: s(form, 'region'), color1: s(form, 'color1') || '#0f4a30', color2: s(form, 'color2') || '#f6b80b',
    elo: int(form, 'elo') ?? 1500, earnings: int(form, 'earnings') ?? 0, seasonPoints: int(form, 'seasonPoints') ?? 0, monthPoints: int(form, 'monthPoints') ?? 0,
  }
  const i = id(form)
  if (i) await db.update(teams).set(values).where(eq(teams.id, i)); else await db.insert(teams).values(values)
  done('/admin/teams?saved=1')
}
export async function deleteTeam(form: FormData) { await requireAdmin(); await db.delete(teams).where(eq(teams.id, id(form)!)); done('/admin/teams') }

export async function savePlayer(form: FormData) {
  await requireAdmin()
  const values = {
    name: s(form, 'name'), teamId: int(form, 'teamId'), role: s(form, 'role') || 'Attacker', townHall: int(form, 'townHall'),
    hitRate: int(form, 'hitRate'), accountTag: opt(form, 'accountTag')?.toUpperCase() ?? null, country: opt(form, 'country')?.toUpperCase() ?? null,
  }
  const i = id(form)
  if (i) await db.update(players).set(values).where(eq(players.id, i)); else await db.insert(players).values(values)
  done('/admin/players?saved=1')
}
export async function deletePlayer(form: FormData) { await requireAdmin(); await db.delete(players).where(eq(players.id, id(form)!)); done('/admin/players') }

export async function saveEvent(form: FormData) {
  await requireAdmin()
  const name = s(form, 'name')
  const startDate = s(form, 'startDate')
  const values = {
    name, slug: s(form, 'slug') || slugify(name), startDate, endDate: s(form, 'endDate') || startDate,
    prizePool: int(form, 'prizePool') ?? 0, teamCount: int(form, 'teamCount'), region: s(form, 'region') || 'Global',
    organizer: opt(form, 'organizer'), format: opt(form, 'format'), link: opt(form, 'link'), winnerTeamId: int(form, 'winnerTeamId'),
  }
  const i = id(form)
  if (i) await db.update(events).set(values).where(eq(events.id, i)); else await db.insert(events).values(values)
  done('/admin/events?saved=1')
}
export async function deleteEvent(form: FormData) { await requireAdmin(); await db.delete(events).where(eq(events.id, id(form)!)); done('/admin/events') }

export async function saveMatchAction(form: FormData) {
  await requireAdmin()
  const startsAt = s(form, 'startsAt'), endsAt = s(form, 'endsAt')
  const teamAId = int(form, 'teamAId'), teamBId = int(form, 'teamBId')
  if (!teamAId || !teamBId || teamAId === teamBId || !startsAt) redirect('/admin/matches?error=1')
  await saveMatch(id(form), {
    eventId: int(form, 'eventId'), round: opt(form, 'round'), teamAId, teamBId,
    startsAt: new Date(startsAt), endsAt: endsAt ? new Date(endsAt) : null,
    status: ['scheduled', 'live', 'final'].includes(s(form, 'status')) ? s(form, 'status') : 'scheduled',
    starsA: int(form, 'starsA'), starsB: int(form, 'starsB'), destructionA: num(form, 'destructionA'), destructionB: num(form, 'destructionB'),
    attacksA: int(form, 'attacksA'), attacksB: int(form, 'attacksB'), basesA: bases(form, 'basesA'), basesB: bases(form, 'basesB'),
    ranked: form.get('ranked') === 'on', featured: form.get('featured') === 'on',
  })
  done('/admin/matches?saved=1')
}
export async function deleteMatchAction(form: FormData) { await requireAdmin(); await deleteMatch(id(form)!); done('/admin/matches') }

export async function saveNews(form: FormData) {
  await requireAdmin()
  const title = s(form, 'title')
  const publishedAt = s(form, 'publishedAt')
  const values = { title, slug: s(form, 'slug') || slugify(title), tag: s(form, 'tag') || 'News', summary: opt(form, 'summary'), body: s(form, 'body'), publishedAt: publishedAt ? new Date(publishedAt) : new Date() }
  const i = id(form)
  if (i) await db.update(news).set(values).where(eq(news.id, i)); else await db.insert(news).values(values)
  done('/admin/news?saved=1')
}
export async function deleteNews(form: FormData) { await requireAdmin(); await db.delete(news).where(eq(news.id, id(form)!)); done('/admin/news') }

export async function setFreeAgentApproved(form: FormData) {
  await requireAdmin()
  await db.update(freeAgents).set({ approved: s(form, 'approved') === 'true' }).where(eq(freeAgents.id, id(form)!))
  done('/admin/free-agents')
}
export async function deleteFreeAgent(form: FormData) { await requireAdmin(); await db.delete(freeAgents).where(eq(freeAgents.id, id(form)!)); done('/admin/free-agents') }
