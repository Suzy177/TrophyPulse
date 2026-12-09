import Link from 'next/link'
import { getTeams } from '@/lib/queries'
import { REGIONS } from '@/lib/schema'
import { AdminShell } from '@/components/admin-shell'
import { ConfirmButton } from '@/components/admin'
import { Crest } from '@/components/ui'
import { deleteTeam, saveTeam } from '../actions'

export const metadata = { title: 'Admin: teams', robots: { index: false } }

export default async function AdminTeams({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string }> }) {
  const { edit, saved } = await searchParams
  const all = await getTeams()
  const t = all.find(x => String(x.id) === edit)
  return (
    <AdminShell title="Teams" saved={saved}>
      <h2>{t ? `Edit ${t.name}` : 'Add a team'}</h2>
      <form className="form" action={saveTeam} key={t?.id ?? 'new'}>
        {t && <input type="hidden" name="id" value={t.id} />}
        <label>Name<input name="name" required defaultValue={t?.name} /></label>
        <label>Tag (up to 4 letters)<input name="tag" maxLength={4} defaultValue={t?.tag} /></label>
        <label>Region<select name="region" defaultValue={t?.region ?? 'EU'}>{Object.entries(REGIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>URL name<input name="slug" placeholder="made from the name" defaultValue={t?.slug} /></label>
        <label>Main colour<input name="color1" type="color" defaultValue={t?.color1 ?? '#0f4a30'} /></label>
        <label>Tag colour<input name="color2" type="color" defaultValue={t?.color2 ?? '#f6b80b'} /></label>
        <label>Elo<input name="elo" type="number" defaultValue={t?.elo ?? 1500} /></label>
        <label>Earnings ($)<input name="earnings" type="number" min={0} defaultValue={t?.earnings ?? 0} /></label>
        <label>Season points<input name="seasonPoints" type="number" defaultValue={t?.seasonPoints ?? 0} /></label>
        <label>Month points<input name="monthPoints" type="number" defaultValue={t?.monthPoints ?? 0} /></label>
        <div className="wide row-actions"><button className="go" type="submit">{t ? 'Save team' : 'Add team'}</button>{t && <Link href="/admin/teams">Cancel</Link>}</div>
      </form>
      <div className="scroll"><table>
        <thead><tr><th>Team</th><th>Region</th><th className="n">Elo</th><th className="n">Earnings</th><th></th></tr></thead>
        <tbody>{all.map(x => (
          <tr key={x.id}>
            <td><span className="tn"><Crest team={x} size={24} />{x.name}</span></td><td>{x.region}</td><td className="n">{x.elo}</td><td className="n">{x.earnings.toLocaleString('en-US')}</td>
            <td><div className="row-actions"><Link className="btn" href={`/admin/teams?edit=${x.id}`}>Edit</Link>
              <form action={deleteTeam}><input type="hidden" name="id" value={x.id} /><ConfirmButton message={`Delete ${x.name} and all its matches?`}>Delete</ConfirmButton></form></div></td>
          </tr>
        ))}</tbody>
      </table></div>
    </AdminShell>
  )
}
