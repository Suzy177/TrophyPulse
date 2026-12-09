'use server'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { freeAgents, REGIONS } from '@/lib/schema'

const str = (f: FormData, k: string, max: number) => String(f.get(k) ?? '').trim().slice(0, max)
const int = (f: FormData, k: string, lo: number, hi: number) => {
  const n = parseInt(String(f.get(k) ?? ''), 10)
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : null
}

export async function postFreeAgent(form: FormData) {
  if (str(form, 'website', 100)) redirect('/free-agents?posted=1') // honeypot for bots
  const name = str(form, 'name', 30)
  const region = str(form, 'region', 10)
  if (!name || !(region in REGIONS)) redirect('/free-agents?error=1')
  await db.insert(freeAgents).values({
    name, region,
    accountTag: str(form, 'accountTag', 12).toUpperCase() || null,
    townHall: int(form, 'townHall', 1, 20),
    hitRate: int(form, 'hitRate', 0, 100),
    discord: str(form, 'discord', 40) || null,
    note: str(form, 'note', 300) || null,
    approved: false,
  })
  redirect('/free-agents?posted=1')
}
