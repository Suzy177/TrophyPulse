import { getFreeAgents } from '@/lib/queries'
import { regionName } from '@/lib/format'
import { AdminShell } from '@/components/admin-shell'
import { ConfirmButton } from '@/components/admin'
import { Empty } from '@/components/ui'
import { deleteFreeAgent, setFreeAgentApproved } from '../actions'

export const metadata = { title: 'Admin: free agents', robots: { index: false } }

export default async function AdminFreeAgents() {
  const all = await getFreeAgents(false)
  const pending = all.filter(f => !f.approved), live = all.filter(f => f.approved)
  const Row = ({ f }: { f: (typeof all)[number] }) => (
    <div className="card">
      <h3>{f.name} {f.townHall ? <span className="meta">TH{f.townHall}</span> : null}</h3>
      <div className="meta">{regionName(f.region)}{f.hitRate != null ? ` · ${f.hitRate}% hit rate` : ''}{f.accountTag ? ` · ${f.accountTag}` : ''}{f.discord ? ` · Discord ${f.discord}` : ''}</div>
      {f.note && <p style={{ margin: 0 }}>{f.note}</p>}
      <div className="row-actions">
        <form action={setFreeAgentApproved}><input type="hidden" name="id" value={f.id} /><input type="hidden" name="approved" value={String(!f.approved)} /><button type="submit" className={f.approved ? '' : 'go'}>{f.approved ? 'Hide' : 'Approve'}</button></form>
        <form action={deleteFreeAgent}><input type="hidden" name="id" value={f.id} /><ConfirmButton>Delete</ConfirmButton></form>
      </div>
    </div>
  )
  return (
    <AdminShell title="Free agents">
      <h2 style={{ marginBottom: 12 }}>Waiting for approval ({pending.length})</h2>
      <div className="grid">{pending.map(f => <Row key={f.id} f={f} />)}</div>
      {!pending.length && <Empty>Nothing waiting.</Empty>}
      <h2 style={{ margin: '28px 0 12px' }}>Showing on the site ({live.length})</h2>
      <div className="grid">{live.map(f => <Row key={f.id} f={f} />)}</div>
    </AdminShell>
  )
}
