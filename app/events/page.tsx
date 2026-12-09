import Link from 'next/link'
import { getEvents, getTeamContext } from '@/lib/queries'
import { EventCard, Empty } from '@/components/ui'
import { eventStatus, type EventStatus } from '@/lib/format'

export const metadata = { title: 'Events' }
const ORDER: Record<EventStatus, number> = { Live: 0, Upcoming: 1, Completed: 2 }

export default async function Events({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = '' } = await searchParams
  const [{ byId }, events] = await Promise.all([getTeamContext(), getEvents()])
  const shown = events
    .map(e => ({ e, s: eventStatus(e) }))
    .filter(x => !status || x.s === status)
    .sort((x, y) => ORDER[x.s] - ORDER[y.s] || (x.s === 'Completed' ? y.e.endDate.localeCompare(x.e.endDate) : x.e.startDate.localeCompare(y.e.startDate)))
  return (
    <div className="band"><div className="wrap">
      <h1>Events</h1>
      <div className="tools">
        {['', 'Live', 'Upcoming', 'Completed'].map(s => <Link key={s} className={'btn' + (s === status ? ' on' : '')} href={s ? `/events?status=${s}` : '/events'}>{s || 'All'}</Link>)}
      </div>
      <div className="grid">{shown.map(({ e }) => <EventCard key={e.id} e={e} winner={e.winnerTeamId ? byId.get(e.winnerTeamId) : undefined} />)}</div>
      {!shown.length && <Empty>No events here yet.</Empty>}
    </div></div>
  )
}
