import Link from 'next/link'
import { getPlayers, getTeams } from '@/lib/queries'
import { AdminShell } from '@/components/admin-shell'
import { ConfirmButton } from '@/components/admin'
import { deletePlayer, savePlayer } from '../actions'

export const metadata = { title: 'Admin: players', robots: { index: false } }

export default async function AdminPlayers({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string }> }) {
  const { edit, saved } = await searchParams
  const [all, teams] = await Promise.all([getPlayers(), getTeams()])
  const tm = new Map(teams.map(t => [t.id, t.name]))
  const p = all.find(x => String(x.id) === edit)
  return (
    <AdminShell title="Players" saved={saved}>
      <h2>{p ? `Edit ${p.name}` : 'Add a player'}</h2>
      <form className="form" action={savePlayer} key={p?.id ?? 'new'}>
        {p && <input type="hidden" name="id" value={p.id} />}
        <label>Name<input name="name" required defaultValue={p?.name} /></label>
        <label>Team<select name="teamId" defaultValue={p?.teamId ?? ''}><option value="">No team</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
        <label>Role<select name="role" defaultValue={p?.role ?? 'Attacker'}><option>Captain</option><option>Attacker</option><option>Substitute</option><option>Coach</option></select></label>
        <label>Town Hall<input name="townHall" type="number" min={1} max={20} defaultValue={p?.townHall ?? 17} /></label>
        <label>Hit rate %<input name="hitRate" type="number" min={0} max={100} defaultValue={p?.hitRate ?? ''} /></label>
        <label>Account tag<input name="accountTag" defaultValue={p?.accountTag ?? ''} placeholder="#2LQ8V9P" /></label>
        <label>Country code<input name="country" maxLength={2} defaultValue={p?.country ?? ''} placeholder="DE" /></label>
        <div className="wide row-actions"><button className="go" type="submit">{p ? 'Save player' : 'Add player'}</button>{p && <Link href="/admin/players">Cancel</Link>}</div>
      </form>
      <div className="scroll"><table>
        <thead><tr><th>Player</th><th>Team</th><th>Role</th><th>Tag</th><th></th></tr></thead>
        <tbody>{all.map(x => (
          <tr key={x.id}><td>{x.name}</td><td>{x.teamId ? tm.get(x.teamId) : '–'}</td><td>{x.role}</td><td>{x.accountTag ?? '–'}</td>
            <td><div className="row-actions"><Link className="btn" href={`/admin/players?edit=${x.id}`}>Edit</Link>
              <form action={deletePlayer}><input type="hidden" name="id" value={x.id} /><ConfirmButton>Delete</ConfirmButton></form></div></td></tr>
        ))}</tbody>
      </table></div>
    </AdminShell>
  )
}
