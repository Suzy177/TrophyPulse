import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import { Nav } from '@/components/nav'
import { Logo } from '@/components/ui'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'TrophyPulse: competitive Clash hub', template: '%s · TrophyPulse' },
  description: 'Matches, power rankings, rosters, free agents and tournaments for competitive Clash of Clans, in one place.',
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0f4a30' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Figtree:wght@400;600;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <header className="top">
          <div className="wrap">
            <Link className="logo" href="/"><Logo />TrophyPulse</Link>
            <Nav />
          </div>
        </header>
        <main>{children}</main>
        <footer className="band">
          <div className="wrap">
            <div><div className="logo">TrophyPulse</div><p>Matches, rankings, rosters and events for competitive Clash of Clans, in one place.</p></div>
            <div><b>Explore</b><br /><Link href="/rankings">Rankings</Link> · <Link href="/events">Events</Link> · <Link href="/free-agents">Free agents</Link> · <Link href="/bot">Discord bot</Link></div>
            <div><b>Support</b><p>Donation and Discord links will appear here once they&apos;re set up.</p><p className="small">Not affiliated with or endorsed by Supercell. <Link href="/admin">Admin</Link></p></div>
          </div>
        </footer>
      </body>
    </html>
  )
}
