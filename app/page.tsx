import Link from 'next/link'
import { getEvents, getLive, getNews, getResults, getTeamContext, getUpcoming, getWeekChange } from '@/lib/queries'
import { EventCard, Crest, LiveBoard, MatchRow, Empty } from '@/components/ui'
import { LocalTime, Countdown } from '@/components/time'
import { eventStatus, fmtDate } from '@/lib/format'

export default async function Home() {
  const [{ all, byId, rank }, live, upcoming, results, news, events, week] = await Promise.all([
    getTeamContext(), getLive(), getUpcoming(5), getResults(5), getNews(3), getEvents(), getWeekChange(),
  ])
  const feat = live[0]
  const activeEvents = events.filter(e => eventStatus(e) !== 'Completed').slice(0, 4)
  return (
    <>
      <div className="band field">
        <div className="wrap hero">
          {feat ? <LiveBoard m={feat} rank={rank} /> : (
            <div className="board"><h1>No war is live right now</h1><p>The next match starts soon. See what is coming up next, or browse every <Link href="/matches">matches</Link>.</p></div>
          )}
          <div className="upnext">
            <h2>Up next</h2>
            {upcoming.length ? upcoming.map(m => (
              <div className="ui" key={m.id}>
                <div><div className="t"><LocalTime iso={m.startsAt.toISOString()} mode="time" /></div><div className="d"><LocalTime iso={m.startsAt.toISOString()} mode="date" /></div></div>
                <div><div className="m">{m.a.name} vs {m.b.name}</div><div className="e">{m.eventName ?? 'Friendly'} · <Countdown iso={m.startsAt.toISOString()} /></div></div>
              </div>
            )) : <p>No matches scheduled.</p>}
          </div>
        </div>
      </div>
      <div className="band">
        <div className="wrap cols">
          <div>
            <div className="sec"><h2>Latest results</h2><Link href="/matches?tab=results">All matches</Link></div>
            {results.length ? results.map(m => <MatchRow key={m.id} m={m} />) : <Empty>No results yet.</Empty>}
          </div>
          <div>
            <div className="sec"><h2>Power rankings</h2><Link href="/rankings">Full table</Link></div>
            {all.slice(0, 8).map((t, i) => {
              const d = week.get(t.id) ?? 0
              return (
                <Link className="rk" key={t.id} href={`/teams/${t.slug}`}>
                  <span className="p">{i + 1}</span><Crest team={t} size={28} />
                  <span><b>{t.name}</b> {d ? <span className={'chg ' + (d > 0 ? 'u' : 'dn')}>{d > 0 ? '▲' : '▼'} {Math.abs(d)}</span> : null}</span>
                  <span className="v">{t.elo}</span>
                </Link>
              )
            })}
          </div>
          <div>
            <div className="sec"><h2>News</h2><Link href="/news">All news</Link></div>
            {news.length ? news.map(n => (
              <article className="news" key={n.id}>
                <span className="tag">{n.tag}</span> <span className="meta">· {fmtDate(n.publishedAt.toISOString().slice(0, 10))}</span>
                <h3><Link href={`/news/${n.slug}`} style={{ textDecoration: 'none' }}>{n.title}</Link></h3>
              </article>
            )) : <Empty>No news yet.</Empty>}
          </div>
        </div>
      </div>
      <div className="band" style={{ background: 'var(--card)' }}>
        <div className="wrap">
          <div className="sec"><h2>Live and upcoming events</h2><Link href="/events">All events</Link></div>
          <div className="grid">{activeEvents.map(e => <EventCard key={e.id} e={e} winner={e.winnerTeamId ? byId.get(e.winnerTeamId) : undefined} />)}</div>
          {!activeEvents.length && <Empty>No events scheduled.</Empty>}
        </div>
      </div>
    </>
  )
}
