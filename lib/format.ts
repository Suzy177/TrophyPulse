import { REGIONS } from './schema'

export const money = (n: number) => '$' + n.toLocaleString('en-US')
export const regionName = (r: string) => (REGIONS as Record<string, string>)[r] ?? r

export function slugify(s: string) {
  return s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'item'
}

/** Today's date in UTC as YYYY-MM-DD, used to derive event status. */
export const todayUTC = () => new Date().toISOString().slice(0, 10)

export type EventStatus = 'Live' | 'Upcoming' | 'Completed'
export function eventStatus(e: { startDate: string; endDate: string }, today = todayUTC()): EventStatus {
  if (today < e.startDate) return 'Upcoming'
  if (today > e.endDate) return 'Completed'
  return 'Live'
}

export function fmtDate(d: string) {
  // date-only strings: format in UTC so the day never shifts
  return new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

export function winnerIsA(m: { starsA: number | null; starsB: number | null; destructionA: number | null; destructionB: number | null }) {
  const sa = m.starsA ?? 0, sb = m.starsB ?? 0
  return sa > sb || (sa === sb && (m.destructionA ?? 0) > (m.destructionB ?? 0))
}
