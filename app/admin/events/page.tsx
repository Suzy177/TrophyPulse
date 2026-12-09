import Link from 'next/link'
import { getEvents, getTeams } from '@/lib/queries'
import { REGIONS } from '@/lib/schema'
import { eventStatus } from '@/lib/format'
import { AdminShell } from '@/components/admin-shell'
import { ConfirmButton } from '@/components/admin'
import { deleteEvent, saveEvent } from '../actions'

export const metadata = { title: 'Admin: events', robots: { index: false } }

export default async function AdminEvents({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string }> }) {
  const { edit, saved } = await searchParams
  const [all, teams] = await Promise.all([getEvents(), getTeams()])
  const e = all.find(x => String(x.id) === edit)
  return (
    <AdminShell title="Events" saved={saved}>
      <h2>{e ? `Edit ${e.name}` : 'Add an event'}</h2>
      <p className="meta">Live, upcoming and completed are worked out from the dates.</p>
      <form className="form" action={saveEvent} key={e?.id ?? 'new'}>
        {e && <input type="hidden" name="id" value={e.id} />}
        <label>Name<input name="name" required defaultValue={e?.name} /></label>
        <label>URL name<input name="slug" placeholder="made from the name" defaultValue={e?.slug} /></label>
        <label>Start date<input name="startDate" type="date" required defaultValue={e?.startDate} /></label>
        <label>End date<input name="endDate" type="date" defaultValue={e?.endDate} /></label>
        <label>Prize pool ($)<input name="prizePool" type="number" min={0} defaultValue={e?.prizePool ?? 0} /></label>
        <label>Teams<input name="teamCount" type="number" min={0} defaultValue={e?.teamCount ?? ''} /></label>
        <label>Region<select name="region" defaultValue={e?.region ?? 'Global'}><option value="Global">Global</option>{Object.entries(REGIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>Organizer<input name="organizer" defaultValue={e?.organizer ?? ''} /></label>
        <label>Format<input name="format" defaultValue={e?.format ?? ''} placeholder="Swiss into top 8 bracket" /></label>
        <label>Sign-up link<input name="link" type="url" defaultValue={e?.link ?? ''} /></label>
        <label>Winner<select name="winnerTeamId" defaultValue={e?.winnerTeamId ?? ''}><option value="">Not decided</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
        <div className="wide row-actions"><button className="go" type="submit">{e ? 'Save event' : 'Add event'}</button>{e && <Link href="/admin/events">Cancel</Link>}</div>
      </form>
      <div className="scroll"><table>
        <thead><tr><th>Event</th><th>Dates</th><th>Status</th><th className="n">Prize</th><th></th></tr></thead>
        <tbody>{all.map(x => (
          <tr key={x.id}><td>{x.name}</td><td>{x.startDate} to {x.endDate}</td><td>{eventStatus(x)}</td><td className="n">{x.prizePool.toLocaleString('en-US')}</td>
            <td><div className="row-actions"><Link className="btn" href={`/admin/events?edit=${x.id}`}>Edit</Link>
              <form action={deleteEvent}><input type="hidden" name="id" value={x.id} /><ConfirmButton>Delete</ConfirmButton></form></div></td></tr>
        ))}</tbody>
      </table></div>
    </AdminShell>
  )
}
