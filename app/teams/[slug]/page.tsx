import { notFound } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { events, players } from '@/lib/schema'
import { getTeamContext, getTeamMatches, getWeekChange } from '@/lib/queries'
import { Crest, MatchRow, Empty } from '@/components/ui'
import { money, regionName, winnerIsA } from '@/lib/format'

export default async function TeamPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const { all, rank } = await getTeamContext()
  const t = all.find(x => x.slug === slug)
  if (!t) notFound()
  const [roster, ms, titles, week] = await Promise.all([
    db.select().from(players).where(eq(players.teamId, t.id)).orderBy(players.id),
    getTeamMatches(t.id),
    db.select().from(events).where(eq(events.winnerTeamId, t.id)),
    getWeekChange(),
  ])
  const done = ms.filter(m => m.status === 'final')
  const wins = done.filter(m => (m.teamAId === t.id) === winnerIsA(m)).length
  const d = week.get(t.id) ?? 0
  return (
    <>
      <div className="band" style={{ background: t.color1 }}><div className="wrap">
        <div className="thero"><Crest team={t} size={96} /><div><h1>{t.name}</h1><div>{t.tag} · {regionName(t.region)}</div></div></div>
        <div className="stats" style={{ color: '#fff' }}>
          <div className="stat"><b>#{rank.get(t.id)}</b><span>World rank</span></div>
          <div className="stat"><b>{t.elo}</b><span>Elo, {d >= 0 ? '+' : ''}{d} this week</span></div>
          <div className="stat"><b>{money(t.earnings)}</b><span>Earnings</span></div>
          <div className="stat"><b>{wins}-{done.length - wins}</b><span>Recent record</span></div>
          <div className="stat"><b>{t.seasonPoints}</b><span>Season points</span></div>
        </div>
      </div></div>
      <div className="band"><div className="wrap cols">
        <div>
          <h2 style={{ marginBottom: 12 }}>Roster</h2>
          {roster.length ? (
            <table className="stack">
              <thead><tr><th>Player</th><th>Role</th><th className="n">TH</th><th className="n">Hit rate</th><th>Account</th></tr></thead>
              <tbody>{roster.map(p => (
                <tr key={p.id}>
                  <td data-l="Player"><b>{p.name}</b> <span className="meta">{p.country}</span></td>
                  <td data-l="Role">{p.role}</td>
                  <td data-l="TH" className="n">{p.townHall ?? '–'}</td>
                  <td data-l="Hit rate" className="n">{p.hitRate != null ? `${p.hitRate}%` : '–'}</td>
                  <td data-l="Account">{p.accountTag ?? '–'}</td>
                </tr>
              ))}</tbody>
            </table>
          ) : <Empty>No players listed yet.</Empty>}
          {titles.length > 0 && <><h3 style={{ margin: '24px 0 8px' }}>Titles</h3>{titles.map(e => <div key={e.id}>{e.name} · {money(e.prizePool)} pool</div>)}</>}
        </div>
        <div>
          <h2 style={{ marginBottom: 12 }}>Matches</h2>
          {ms.length ? ms.map(m => <MatchRow key={m.id} m={m} />) : <Empty>No matches yet.</Empty>}
        </div>
      </div></div>
    </>
  )
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return { title: slug.replace(/-/g, ' ') }
}
