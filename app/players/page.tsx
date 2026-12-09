import Link from 'next/link'
import { getPlayers, getTeamContext } from '@/lib/queries'
import { Crest, Empty } from '@/components/ui'

export const metadata = { title: 'Players and accounts' }

export default async function Players({ searchParams }: { searchParams: Promise<{ q?: string; role?: string }> }) {
  const { q = '', role = '' } = await searchParams
  const [{ byId }, all] = await Promise.all([getTeamContext(), getPlayers()])
  const ql = q.trim().toLowerCase()
  const shown = all.filter(p => (!role || p.role === role) && (!ql || `${p.name} ${p.teamId ? byId.get(p.teamId)?.name : ''} ${p.accountTag ?? ''}`.toLowerCase().includes(ql)))
  return (
    <div className="band"><div className="wrap">
      <h1>Players and accounts</h1>
      <p className="lead">Every listed player with their in-game account tag and hit rate across ranked wars this season.</p>
      <form className="tools" action="/players">
        <input name="q" type="search" defaultValue={q} placeholder="Search name, team or tag" aria-label="Search players" />
        <select name="role" defaultValue={role} aria-label="Role"><option value="">All roles</option><option>Captain</option><option>Attacker</option><option>Coach</option><option>Substitute</option></select>
        <button type="submit">Search</button>
      </form>
      {shown.length ? (
        <table className="stack">
          <thead><tr><th>Player</th><th>Team</th><th>Role</th><th className="n">TH</th><th className="n">Hit rate</th><th>Account tag</th><th>Country</th></tr></thead>
          <tbody>{shown.map(p => {
            const t = p.teamId ? byId.get(p.teamId) : undefined
            return (
              <tr key={p.id}>
                <td data-l="Player"><b>{p.name}</b></td>
                <td data-l="Team">{t ? <Link className="tn" href={`/teams/${t.slug}`}><Crest team={t} size={22} />{t.name}</Link> : 'Free agent'}</td>
                <td data-l="Role">{p.role}</td>
                <td data-l="TH" className="n">{p.townHall ?? '–'}</td>
                <td data-l="Hit rate" className="n">{p.hitRate != null ? `${p.hitRate}%` : '–'}</td>
                <td data-l="Account tag">{p.accountTag ?? '–'}</td>
                <td data-l="Country">{p.country ?? '–'}</td>
              </tr>
            )
          })}</tbody>
        </table>
      ) : <Empty>No players match.</Empty>}
    </div></div>
  )
}
