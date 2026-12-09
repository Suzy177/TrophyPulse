'use client'
import { useEffect, useState } from 'react'

/** Renders a timestamp in the viewer's own time zone (server renders UTC first). */
export function LocalTime({ iso, mode }: { iso: string; mode: 'time' | 'date' | 'datetime' }) {
  const [, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const d = new Date(iso)
  const opts: Intl.DateTimeFormatOptions =
    mode === 'time' ? { hour: '2-digit', minute: '2-digit' }
    : mode === 'date' ? { weekday: 'short', month: 'short', day: 'numeric' }
    : { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
  return <time dateTime={iso} suppressHydrationWarning>{d.toLocaleString(undefined, opts)}</time>
}

export function Countdown({ iso, suffix = '' }: { iso: string; suffix?: string }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t) }, [])
  let m = Math.max(0, Math.round((new Date(iso).getTime() - now) / 60000))
  const h = Math.floor(m / 60); m %= 60
  const text = suffix
    ? `${h}h ${m}m${suffix}`
    : h >= 24 ? `in ${Math.floor(h / 24)}d ${h % 24}h` : h ? `in ${h}h ${m}m` : m ? `in ${m}m` : 'starting'
  return <span suppressHydrationWarning>{text}</span>
}
