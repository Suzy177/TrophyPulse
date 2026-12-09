import Link from 'next/link'
import { notFound } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { events } from '@/lib/schema'
import { getEventMatches, getTeamContext } from '@/lib/queries'
import { MatchRow, Empty } from '@/components/ui'
import { eventStatus, fmtDate, money, regionName } from '@/lib/format'

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const { byId } = await getTeamContext()
  const [e] = await db.select().from(events).where(eq(events.slug, slug))
  if (!e) notFound()
  const ms = await getEventMatches(e.id)
  const status = eventStatus(e)
  const winner = e.winnerTeamId ? byId.get(e.winnerTeamId) : undefined
  return (
    <>
      <div className="band field"><div className="wrap">
        <span className={'chip ' + status}>{status}</span>
        <h1 style={{ margin: '10px 0' }}>{e.name}</h1>
        <div className="stats">
          <div className="stat"><b>{money(e.prizePool)}</b><span>Prize pool</span></div>
          <div className="stat"><b>{fmtDate(e.startDate)}</b><span>{e.startDate === e.endDate ? 'Date' : `to ${fmtDate(e.endDate)}`}</span></div>
          {e.teamCount ? <div className="stat"><b>{e.teamCount}</b><span>Teams</span></div> : null}
          <div className="stat"><b>{regionName(e.region)}</b><span>Region</span></div>
          {winner && <div className="stat"><b>{winner.name}</b><span>Winner</span></div>}
        </div>
      </div></div>
      <div className="band"><div className="wrap cols">
        <div>
          <h2 style={{ marginBottom: 12 }}>About</h2>
          <dl className="kv">
            {e.organizer && <><dt>Organizer</dt><dd>{e.organizer}</dd></>}
            {e.format && <><dt>Format</dt><dd>{e.format}</dd></>}
            {e.link && <><dt>Sign-up</dt><dd><a href={e.link} rel="noopener noreferrer" target="_blank">{e.link}</a></dd></>}
            {winner && <><dt>Winner</dt><dd><Link href={`/teams/${winner.slug}`}>{winner.name}</Link></dd></>}
          </dl>
        </div>
        <div>
          <h2 style={{ marginBottom: 12 }}>Matches</h2>
          {ms.length ? ms.map(m => <MatchRow key={m.id} m={m} />) : <Empty>No matches listed for this event yet.</Empty>}
        </div>
      </div></div>
    </>
  )
}
