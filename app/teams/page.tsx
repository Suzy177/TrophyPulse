import Link from 'next/link'
import { getTeams } from '@/lib/queries'
import { Crest, Empty } from '@/components/ui'
import { money, regionName } from '@/lib/format'
import { REGIONS } from '@/lib/schema'

export const metadata = { title: 'Teams' }

export default async function Teams({ searchParams }: { searchParams: Promise<{ q?: string; region?: string }> }) {
  const { q = '', region = '' } = await searchParams
  const teams = await getTeams()
  const ql = q.trim().toLowerCase()
  const shown = teams.map((t, i) => ({ t, rank: i + 1 })).filter(({ t }) => (!region || t.region === region) && (!ql || `${t.name} ${t.tag}`.toLowerCase().includes(ql)))
  return (
    <div className="band"><div className="wrap">
      <h1>Teams</h1>
      <form className="tools" action="/teams">
        <input name="q" type="search" defaultValue={q} placeholder="Search teams" aria-label="Search teams" />
        <select name="region" defaultValue={region} aria-label="Region">
          <option value="">All regions</option>
          {Object.entries(REGIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button type="submit">Search</button>
      </form>
      <div className="grid">
        {shown.map(({ t, rank }) => (
          <Link className="card" key={t.id} href={`/teams/${t.slug}`}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><Crest team={t} size={48} /><div><h3>{t.name}</h3><span className="meta">{t.tag} · {regionName(t.region)}</span></div></div>
            <dl className="kv"><dt>World rank</dt><dd>#{rank}</dd><dt>Elo</dt><dd>{t.elo}</dd><dt>Earnings</dt><dd>{money(t.earnings)}</dd></dl>
          </Link>
        ))}
      </div>
      {!shown.length && <Empty>No teams match that search.</Empty>}
    </div></div>
  )
}
