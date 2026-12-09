import Link from 'next/link'
import { getLive, getResults, getUpcoming, type MatchView } from '@/lib/queries'
import { MatchRow, Empty } from '@/components/ui'
import { LocalTime } from '@/components/time'

export const metadata = { title: 'Matches' }

function byDay(list: MatchView[]) {
  const groups: { key: string; iso: string; items: MatchView[] }[] = []
  for (const m of list) {
    const key = m.startsAt.toISOString().slice(0, 10)
    const g = groups.at(-1)
    if (g?.key === key) g.items.push(m); else groups.push({ key, iso: m.startsAt.toISOString(), items: [m] })
  }
  return groups
}

export default async function Matches({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams
  const results = tab === 'results'
  const [live, list] = await Promise.all([getLive(), results ? getResults(100) : getUpcoming(100)])
  return (
    <div className="band"><div className="wrap">
      <h1>Matches</h1>
      <p className="lead">Five-versus-five clan wars. A win goes to the side with more stars out of 15, and destruction breaks ties.</p>
      <div className="tools">
        <Link className={'btn' + (!results ? ' on' : '')} href="/matches">Upcoming</Link>
        <Link className={'btn' + (results ? ' on' : '')} href="/matches?tab=results">Results</Link>
      </div>
      {!results && live.length > 0 && <><h3 style={{ margin: '22px 0 4px' }}>Live now</h3>{live.map(m => <MatchRow key={m.id} m={m} />)}</>}
      {byDay(list).map(g => (
        <section key={g.key}>
          <h3 style={{ margin: '22px 0 4px' }}><LocalTime iso={g.iso} mode="date" /></h3>
          {g.items.map(m => <MatchRow key={m.id} m={m} />)}
        </section>
      ))}
      {!list.length && <Empty>{results ? 'No results yet.' : 'No upcoming matches.'}</Empty>}
    </div></div>
  )
}
