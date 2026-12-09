import Link from 'next/link'
import { getTeams, getWeekChange } from '@/lib/queries'
import { Crest } from '@/components/ui'
import { money } from '@/lib/format'
import type { Team } from '@/lib/schema'

export const metadata = { title: 'Rankings' }

const KEYS = { elo: ['Elo', 'elo'], earnings: ['Earnings', 'earnings'], season: ['Season', 'seasonPoints'], month: ['This month', 'monthPoints'] } as const
type Key = keyof typeof KEYS

export default async function Rankings({ searchParams }: { searchParams: Promise<{ by?: string }> }) {
  const by: Key = ((await searchParams).by as Key) in KEYS ? ((await searchParams).by as Key) : 'elo'
  const field = KEYS[by][1] as keyof Team
  const [teams, week] = await Promise.all([getTeams(), getWeekChange()])
  const sorted = [...teams].sort((a, b) => (b[field] as number) - (a[field] as number))
  const max = (sorted[0]?.[field] as number) ?? 1
  const min = by === 'elo' ? Math.min(...sorted.map(t => t.elo)) - 100 : 0
  return (
    <div className="band"><div className="wrap">
      <h1>Rankings</h1>
      <p className="lead">Elo moves after every ranked war, with bigger swings for upsets. Earnings are lifetime prize money. Season and monthly points come from placements in listed events.</p>
      <div className="tools">
        {(Object.keys(KEYS) as Key[]).map(k => <Link key={k} className={'btn' + (k === by ? ' on' : '')} href={`/rankings?by=${k}`}>{KEYS[k][0]}</Link>)}
      </div>
      <div className="scroll"><table>
        <thead><tr><th className="n">#</th><th>Team</th><th>Region</th>{by === 'elo' && <th className="n">7 days</th>}<th className="n">{KEYS[by][0]}</th><th style={{ width: '28%' }}></th></tr></thead>
        <tbody>
          {sorted.map((t, i) => {
            const v = t[field] as number, d = week.get(t.id) ?? 0
            return (
              <tr key={t.id}>
                <td className="n"><b>{i + 1}</b></td>
                <td><Link className="tn" href={`/teams/${t.slug}`}><Crest team={t} size={26} />{t.name}</Link></td>
                <td>{t.region}</td>
                {by === 'elo' && <td className="n">{d ? <span className={'chg ' + (d > 0 ? 'u' : 'dn')}>{d > 0 ? '▲' : '▼'} {Math.abs(d)}</span> : '–'}</td>}
                <td className="n"><b>{by === 'earnings' ? money(v) : v.toLocaleString('en-US')}</b></td>
                <td><div className="bar"><i style={{ width: `${max > min ? ((v - min) / (max - min)) * 100 : 0}%` }} /></div></td>
              </tr>
            )
          })}
        </tbody>
      </table></div>
    </div></div>
  )
}
