import Link from 'next/link'
import { getAllMatches, getEvents, getTeams } from '@/lib/queries'
import { AdminShell } from '@/components/admin-shell'
import { ConfirmButton, DateTimeInput } from '@/components/admin'
import { LocalTime } from '@/components/time'
import { deleteMatchAction, saveMatchAction } from '../actions'

export const metadata = { title: 'Admin: matches', robots: { index: false } }
const fmtBases = (b: (number | null)[] | null) => (b ?? []).map(x => (x == null ? '-' : x)).join(',')

export default async function AdminMatches({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string; error?: string }> }) {
  const { edit, saved, error } = await searchParams
  const [all, teams, events] = await Promise.all([getAllMatches(), getTeams(), getEvents()])
  const m = all.find(x => String(x.id) === edit)
  return (
    <AdminShell title="Matches" saved={saved} error={error ? 'Pick two different teams and a start time.' : undefined}>
      <h2>{m ? `Edit ${m.a.name} vs ${m.b.name}` : 'Add a match'}</h2>
      <form className="form" action={saveMatchAction} key={m?.id ?? 'new'}>
        {m && <input type="hidden" name="id" value={m.id} />}
        <label>Team A<select name="teamAId" required defaultValue={m?.teamAId ?? ''}><option value="" disabled>Pick a team</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
        <label>Team B<select name="teamBId" required defaultValue={m?.teamBId ?? ''}><option value="" disabled>Pick a team</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
        <label>Event<select name="eventId" defaultValue={m?.eventId ?? ''}><option value="">Friendly / none</option>{events.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select></label>
        <label>Round<input name="round" defaultValue={m?.round ?? ''} placeholder="Upper bracket semifinal" /></label>
        <DateTimeInput name="startsAt" label="Starts" required defaultIso={m?.startsAt.toISOString()} />
        <DateTimeInput name="endsAt" label="War day ends" defaultIso={m?.endsAt?.toISOString()} />
        <label>Status<select name="status" defaultValue={m?.status ?? 'scheduled'}><option value="scheduled">Scheduled</option><option value="live">Live</option><option value="final">Final</option></select></label>
        <label>Stars A<input name="starsA" type="number" min={0} max={30} defaultValue={m?.starsA ?? ''} /></label>
        <label>Stars B<input name="starsB" type="number" min={0} max={30} defaultValue={m?.starsB ?? ''} /></label>
        <label>Destruction A %<input name="destructionA" type="number" step="0.1" min={0} max={100} defaultValue={m?.destructionA ?? ''} /></label>
        <label>Destruction B %<input name="destructionB" type="number" step="0.1" min={0} max={100} defaultValue={m?.destructionB ?? ''} /></label>
        <label>Attacks used A<input name="attacksA" type="number" min={0} max={20} defaultValue={m?.attacksA ?? ''} /></label>
        <label>Attacks used B<input name="attacksB" type="number" min={0} max={20} defaultValue={m?.attacksB ?? ''} /></label>
        <label>Stars per base, A<input name="basesA" defaultValue={fmtBases(m?.basesA ?? null)} placeholder="3,3,2,2,-" /></label>
        <label>Stars per base, B<input name="basesB" defaultValue={fmtBases(m?.basesB ?? null)} placeholder="3,2,2,-,-" /></label>
        <label className="check"><input type="checkbox" name="ranked" defaultChecked={m?.ranked ?? true} /> Ranked (counts for Elo)</label>
        <label className="check"><input type="checkbox" name="featured" defaultChecked={m?.featured ?? false} /> Feature on home page when live</label>
        <div className="wide row-actions"><button className="go" type="submit">{m ? 'Save match' : 'Add match'}</button>{m && <Link href="/admin/matches">Cancel</Link>}
          {m?.eloDeltaA != null && <span className="meta">This result moved Elo by {m.eloDeltaA} / {m.eloDeltaB}. Saving recalculates it.</span>}</div>
      </form>
      <div className="scroll"><table>
        <thead><tr><th>When</th><th>Match</th><th>Status</th><th className="n">Score</th><th></th></tr></thead>
        <tbody>{all.map(x => (
          <tr key={x.id}>
            <td><LocalTime iso={x.startsAt.toISOString()} mode="datetime" /></td>
            <td>{x.a.name} vs {x.b.name}<div className="meta">{x.eventName ?? 'Friendly'}</div></td>
            <td>{x.status}</td>
            <td className="n">{x.starsA != null ? `${x.starsA} : ${x.starsB}` : '–'}</td>
            <td><div className="row-actions"><Link className="btn" href={`/admin/matches?edit=${x.id}`}>Edit</Link>
              <form action={deleteMatchAction}><input type="hidden" name="id" value={x.id} /><ConfirmButton>Delete</ConfirmButton></form></div></td>
          </tr>
        ))}</tbody>
      </table></div>
    </AdminShell>
  )
}
