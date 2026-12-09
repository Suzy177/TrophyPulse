'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const pad = (n: number) => String(n).padStart(2, '0')
const toLocalInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`

/** datetime-local in the admin's own time zone, submitted to the server as a UTC ISO string. */
export function DateTimeInput({ name, label, defaultIso, required }: { name: string; label: string; defaultIso?: string | null; required?: boolean }) {
  const [iso, setIso] = useState(defaultIso ?? '')
  return (
    <label>{label}
      <input type="datetime-local" required={required} defaultValue={defaultIso ? toLocalInput(new Date(defaultIso)) : ''} suppressHydrationWarning
        onChange={e => setIso(e.target.value ? new Date(e.target.value).toISOString() : '')} />
      <input type="hidden" name={name} value={iso} />
    </label>
  )
}

export function ConfirmButton({ children, message = 'Delete this for good?' }: { children: React.ReactNode; message?: string }) {
  return <button type="submit" className="danger" onClick={e => { if (!window.confirm(message)) e.preventDefault() }}>{children}</button>
}

const LINKS = [['/admin', 'Overview'], ['/admin/matches', 'Matches'], ['/admin/teams', 'Teams'], ['/admin/players', 'Players'], ['/admin/events', 'Events'], ['/admin/news', 'News'], ['/admin/free-agents', 'Free agents']] as const
export function AdminNav() {
  const path = usePathname()
  return <div className="admin-nav">{LINKS.map(([h, l]) => <Link key={h} href={h} className={path === h ? 'on' : ''}>{l}</Link>)}</div>
}
