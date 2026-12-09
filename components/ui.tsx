import Link from 'next/link'
import type { Team } from '@/lib/schema'
import type { MatchView } from '@/lib/queries'
import { money, regionName, fmtDate, eventStatus, winnerIsA } from '@/lib/format'
import type { Event } from '@/lib/schema'
import { LocalTime, Countdown } from './time'

export function Crest({ team, size = 32 }: { team: Pick<Team, 'color1' | 'color2' | 'tag'>; size?: number }) {
  return (
    <svg width={size} height={Math.round(size * 1.1)} viewBox="0 0 40 44" aria-hidden="true" style={{ flex: 'none' }}>
      <path d="M20 1 38 7v14c0 11-8 18-18 22C10 39 2 32 2 21V7z" fill={team.color1} />
      <path d="M20 1 38 7v14c0 11-8 18-18 22z" fill="#000" opacity=".2" />
      <path d="M5 9 20 4l15 5" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="1.5" />
      <text x="20" y="27" textAnchor="middle" fontFamily="Lilita One,sans-serif" fontSize={team.tag.length > 3 ? 10 : 13} fill={team.color2}>{team.tag}</text>
    </svg>
  )
}

const STAR = 'M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6z'
export function Stars({ n }: { n: number }) {
  return <>{[0, 1, 2].map(i => <svg key={i} className={'st' + (i < n ? ' on' : '')} viewBox="0 0 24 24" aria-hidden="true"><path d={STAR} /></svg>)}</>
}

export function Logo() {
  return (
    <svg width="30" height="33" viewBox="0 0 40 44" aria-hidden="true">
      <path d="M20 1 38 7v14c0 11-8 18-18 22C10 39 2 32 2 21V7z" fill="#f6b80b" />
      <path d="M12 12l16 18M28 12 12 30" stroke="#0f4a30" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export function MatchRow({ m }: { m: MatchView }) {
  const done = m.status === 'final'
  const w = done && winnerIsA(m)
  return (
    <>
      <div className="res">
        <Link className={'tm ' + (done ? (w ? 'win' : 'lose') : '')} href={`/teams/${m.a.slug}`}><Crest team={m.a} size={26} />{m.a.name}</Link>
        <div className="sc">
          {done || m.status === 'live'
            ? <>{m.starsA ?? 0} : {m.starsB ?? 0}<small>{m.status === 'live' ? 'Live' : `${m.destructionA ?? 0}% · ${m.destructionB ?? 0}%`}</small></>
            : <><LocalTime iso={m.startsAt.toISOString()} mode="time" /><small><Countdown iso={m.startsAt.toISOString()} /></small></>}
        </div>
        <Link className={'tm r ' + (done ? (w ? 'lose' : 'win') : '')} href={`/teams/${m.b.slug}`}><Crest team={m.b} size={26} />{m.b.name}</Link>
      </div>
      <div className="meta" style={{ margin: '-4px 0 4px' }}>
        {m.eventSlug ? <Link href={`/events/${m.eventSlug}`}>{m.eventName}</Link> : 'Friendly'}
        {m.round ? ` · ${m.round}` : ''} · <LocalTime iso={m.startsAt.toISOString()} mode="date" />
        {done && m.eloDeltaA != null ? ` · Elo ${m.eloDeltaA >= 0 ? '+' : ''}${m.eloDeltaA} / ${m.eloDeltaB! >= 0 ? '+' : ''}${m.eloDeltaB}` : ''}
      </div>
    </>
  )
}

export function EventCard({ e, winner }: { e: Event; winner?: Team }) {
  const status = eventStatus(e)
  return (
    <Link className="card" href={`/events/${e.slug}`}>
      <div><span className={'chip ' + status}>{status}</span></div>
      <h3>{e.name}</h3>
      <div className="prize">{money(e.prizePool)}</div>
      <dl className="kv">
        <dt>Dates</dt><dd>{e.startDate === e.endDate ? fmtDate(e.startDate) : `${fmtDate(e.startDate)} to ${fmtDate(e.endDate)}`}</dd>
        {e.teamCount ? <><dt>Teams</dt><dd>{e.teamCount}</dd></> : null}
        <dt>Region</dt><dd>{regionName(e.region)}</dd>
        {e.format ? <><dt>Format</dt><dd>{e.format}</dd></> : null}
        {e.organizer ? <><dt>Organizer</dt><dd>{e.organizer}</dd></> : null}
        {winner ? <><dt>Winner</dt><dd>{winner.name}</dd></> : null}
      </dl>
    </Link>
  )
}

export function LiveBoard({ m, rank }: { m: MatchView; rank: Map<number, number> }) {
  const sides = [[m.a, m.basesA, m.attacksA, m.b], [m.b, m.basesB, m.attacksB, m.a]] as const
  return (
    <div className="board">
      <div className="bhead">
        <span className="live">Live</span>
        <span>{m.eventName ?? 'Friendly'}{m.round ? ` · ${m.round}` : ''}</span>
        {m.endsAt ? <span><Countdown iso={m.endsAt.toISOString()} suffix=" of war day left" /></span> : null}
      </div>
      <div className="vs">
        <Link className="side" href={`/teams/${m.a.slug}`}><Crest team={m.a} size={72} /><span><b>{m.a.name}</b><small>#{rank.get(m.a.id)} · {regionName(m.a.region)}</small></span></Link>
        <div className="score"><div className="n">{m.starsA ?? 0} : {m.starsB ?? 0}</div><small>stars of 15</small></div>
        <Link className="side r" href={`/teams/${m.b.slug}`}><Crest team={m.b} size={72} /><span><b>{m.b.name}</b><small>#{rank.get(m.b.id)} · {regionName(m.b.region)}</small></span></Link>
      </div>
      <div className="dest">
        <span>{m.destructionA ?? 0}%</span>
        <div className="meter l"><i style={{ width: `${m.destructionA ?? 0}%` }} /></div>
        <div className="meter"><i style={{ width: `${m.destructionB ?? 0}%` }} /></div>
        <span>{m.destructionB ?? 0}%</span>
      </div>
      {(m.basesA?.length || m.basesB?.length) ? (
        <div className="bases">
          {sides.map(([t, bases, attacks]) => (
            <div key={t.id}>
              <div className="blabel">{t.name} on enemy bases{attacks != null ? ` · ${attacks} of 10 attacks used` : ''}</div>
              <div className="brow">
                {(bases ?? []).map((s, i) => (
                  <div className="base" key={i}>Base {i + 1}<div className="stars">{s == null ? <span>not hit</span> : <Stars n={s} />}</div></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="empty">{children}</div>
}
