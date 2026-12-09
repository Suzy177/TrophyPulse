'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [
  ['/matches', 'Matches'], ['/rankings', 'Rankings'], ['/teams', 'Teams'], ['/players', 'Players'],
  ['/free-agents', 'Free agents'], ['/events', 'Events'], ['/news', 'News'], ['/bot', 'Bot'],
] as const

export function Nav() {
  const path = usePathname()
  return (
    <nav>
      {LINKS.map(([href, label]) => (
        <Link key={href} href={href} className={path === href || path.startsWith(href + '/') ? 'on' : ''}>{label}</Link>
      ))}
    </nav>
  )
}
