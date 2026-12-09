import { requireAdmin } from '@/lib/auth'
import { logout } from '@/app/admin/actions'
import { AdminNav } from './admin'

export async function AdminShell({ title, saved, error, children }: { title: string; saved?: string; error?: string; children: React.ReactNode }) {
  await requireAdmin()
  return (
    <div className="band"><div className="wrap">
      <div className="sec"><h1>{title}</h1><form action={logout}><button type="submit">Sign out</button></form></div>
      <AdminNav />
      {saved && <div className="notice ok">Saved.</div>}
      {error && <div className="notice err">{error}</div>}
      {children}
    </div></div>
  )
}
