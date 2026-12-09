import Link from 'next/link'
import { count, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { events, freeAgents, matches, news, players, teams } from '@/lib/schema'
import { AdminShell } from '@/components/admin-shell'

export const metadata = { title: 'Admin', robots: { index: false } }

export default async function Admin() {
  return (
    <AdminShell title="Admin">
      <Overview />
    </AdminShell>
  )
}

async function Overview() {
  const n = (q: Promise<{ n: number }[]>) => q.then(r => r[0].n)
  const [nt, np, nm, nl, ne, nn, pending] = await Promise.all([
    n(db.select({ n: count() }).from(teams)), n(db.select({ n: count() }).from(players)), n(db.select({ n: count() }).from(matches)),
    n(db.select({ n: count() }).from(matches).where(eq(matches.status, 'live'))), n(db.select({ n: count() }).from(events)),
    n(db.select({ n: count() }).from(news)), n(db.select({ n: count() }).from(freeAgents).where(eq(freeAgents.approved, false))),
  ])
  const tiles: [string, number, string][] = [
    ['Free agents waiting for approval', pending, '/admin/free-agents'], ['Live matches', nl, '/admin/matches'], ['Matches', nm, '/admin/matches'],
    ['Teams', nt, '/admin/teams'], ['Players', np, '/admin/players'], ['Events', ne, '/admin/events'], ['News posts', nn, '/admin/news'],
  ]
  return (
    <>
      <div className="grid">{tiles.map(([l, n, h]) => <Link key={l} className="card" href={h}><div className="prize">{n}</div><span>{l}</span></Link>)}</div>
      <h2 style={{ margin: '28px 0 8px' }}>How results work</h2>
      <p className="lead">Add a match as Scheduled, switch it to Live and update stars as attacks land, then mark it Final. Final ranked matches update both teams&apos; Elo automatically. Editing or deleting a final match undoes its Elo change first.</p>
    </>
  )
}
