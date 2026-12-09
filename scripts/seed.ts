/**
 * Fills an empty database with sample teams, players, events, matches, free agents and news.
 *   npm run db:seed            only runs on an empty database
 *   npm run db:seed -- --reset wipes every table first
 * Dates are relative to today, so the sample always has live, upcoming and finished items.
 */
import 'dotenv/config'
import { sql as dsql } from 'drizzle-orm'
import { db, sql } from '../lib/db'
import { eloDelta } from '../lib/elo'
import { events, freeAgents, matches, news, players, teams } from '../lib/schema'

const H = 36e5, D = 864e5, now = Date.now()
const day = (n: number) => new Date(now + n * D).toISOString().slice(0, 10)

const TEAMS = [
  ['ironroot', 'Ironroot', 'IRN', 'EU', '#2f6b3a', '#f6b80b', 2148, 184500, 1420, 312],
  ['ember', 'Ember Syndicate', 'EMB', 'MENA', '#b3261e', '#ffd36b', 2131, 212000, 1385, 340],
  ['tidecallers', 'Tidecallers', 'TDC', 'SEA', '#0a6fa8', '#bdeeff', 2097, 96300, 1290, 255],
  ['vanta-six', 'Vanta Six', 'VX6', 'NA', '#25282e', '#f0f0f0', 2070, 141800, 1240, 268],
  ['stormhold', 'Stormhold', 'STH', 'EU', '#4253c9', '#e3e7ff', 2042, 88400, 1105, 190],
  ['red-lantern', 'Red Lantern', 'RLN', 'EA', '#c2187a', '#ffe0f0', 2015, 120500, 1060, 230],
  ['kairos', 'Kairos', 'KRS', 'MENA', '#6b4a1f', '#f2c879', 1988, 64000, 980, 205],
  ['glacier-pact', 'Glacier Pact', 'GLP', 'EU', '#257f90', '#eafcff', 1961, 51200, 905, 160],
  ['sunforge', 'Sunforge', 'SNF', 'SA', '#d4570a', '#fff1c4', 1940, 47800, 870, 248],
  ['obsidian-order', 'Obsidian Order', 'OBO', 'NA', '#3b2f4a', '#d6c8ff', 1912, 39000, 790, 140],
  ['hollow-crown', 'Hollow Crown', 'HLC', 'LATAM', '#8a1538', '#f6b80b', 1886, 28400, 720, 175],
  ['mirewood', 'Mirewood', 'MRW', 'SEA', '#3e5f2b', '#dcf3b0', 1859, 19600, 655, 120],
] as const

const COUNTRIES: Record<string, string[]> = { NA: ['US', 'CA'], EU: ['DE', 'FR', 'GB', 'ES', 'PL', 'NL'], MENA: ['SA', 'AE', 'EG', 'MA'], SEA: ['ID', 'PH', 'VN', 'MY'], SA: ['IN', 'PK', 'BD', 'LK'], LATAM: ['BR', 'MX', 'AR', 'CL'], EA: ['JP', 'KR', 'TW', 'HK'] }
const NAMES = 'Rook Vexa Kaito Brindle Oskar Nimbus Halvard Zeph Mira Torque Sable Juno Fennec Rayan Quill Drift Leon Basalt Inari Corvo Tahir Pike Orla Kestrel Yusuf Marlo Ash Wren Dario Ibis Kenji Lumen Nadir Pax Riven Soren Tamsin Uzi Vale Wolfe Xan Yara Zaid Bram Cleo Dax Esme Faro Gideon Hana Ivo Jett Koa Lior Moss Nova Otto Pema Rhea Sami Teo Ulla Vik Wade Ximo Yuki Zora Arjun Bea Cass Dune Eli'.split(' ')

let seed = 7
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)]
const tagChars = '0289PYLQGRJCUV'
const accountTag = () => '#' + Array.from({ length: 8 }, () => pick(tagChars.split(''))).join('')

async function main() {
  const reset = process.argv.includes('--reset')
  const [{ n }] = await db.select({ n: dsql<number>`count(*)::int` }).from(teams)
  if (n > 0 && !reset) { console.log(`Database already has ${n} teams. Run with --reset to wipe and reseed.`); return }
  if (reset) await db.execute(dsql`truncate matches, players, free_agents, news, events, teams restart identity cascade`)

  const ts = await db.insert(teams).values(TEAMS.map(([slug, name, tag, region, color1, color2, elo, earnings, seasonPoints, monthPoints]) =>
    ({ slug, name, tag, region, color1, color2, elo, earnings, seasonPoints, monthPoints }))).returning()
  const T = Object.fromEntries(ts.map(t => [t.slug, t]))

  await db.insert(players).values(ts.flatMap((t, ti) => Array.from({ length: 6 }, (_, i) => ({
    name: NAMES[ti * 6 + i], teamId: t.id, role: i === 0 ? 'Captain' : i === 5 ? 'Coach' : 'Attacker',
    townHall: i === 5 ? null : rnd() < 0.85 ? 17 : 16, hitRate: i === 5 ? null : Math.round(68 + rnd() * 28),
    accountTag: accountTag(), country: pick(COUNTRIES[t.region]),
  }))))

  const evs = await db.insert(events).values([
    { slug: 'winter-siege-invitational', name: 'Winter Siege Invitational', startDate: day(-8), endDate: day(12), prizePool: 50000, teamCount: 16, region: 'Global', organizer: 'TrophyPulse', format: 'Groups into double elimination' },
    { slug: 'mena-clash-masters', name: 'MENA Clash Masters', startDate: day(-4), endDate: day(10), prizePool: 30000, teamCount: 12, region: 'MENA', organizer: 'Desert Forge Esports', format: 'Round robin, top 4 playoffs' },
    { slug: 'open-qualifier-12', name: 'Open Qualifier 12', startDate: day(5), endDate: day(5), prizePool: 2000, teamCount: 64, region: 'Global', organizer: 'TrophyPulse', format: 'Single elimination, best of 1' },
    { slug: 'sea-monsoon-league', name: 'SEA Monsoon League', startDate: day(19), endDate: day(47), prizePool: 15000, teamCount: 10, region: 'SEA', organizer: 'Monsoon Gaming', format: 'Weekly league, best of 3 finals' },
    { slug: 'elixir-cup-season-4', name: 'Elixir Cup Season 4', startDate: day(32), endDate: day(55), prizePool: 25000, teamCount: 32, region: 'Global', organizer: 'Elixir Cup', format: 'Swiss into top 8 bracket' },
    { slug: 'autumn-raid-championship', name: 'Autumn Raid Championship', startDate: day(-66), endDate: day(-23), prizePool: 100000, teamCount: 24, region: 'Global', organizer: 'TrophyPulse', format: 'Groups into double elimination', winnerTeamId: T.ember.id },
    { slug: 'eu-stronghold-series', name: 'EU Stronghold Series', startDate: day(-38), endDate: day(-10), prizePool: 20000, teamCount: 16, region: 'EU', organizer: 'Stronghold Series', format: 'Double elimination', winnerTeamId: T.ironroot.id },
    { slug: 'copa-muralla', name: 'Copa Muralla', startDate: day(-90), endDate: day(-75), prizePool: 8000, teamCount: 12, region: 'LATAM', organizer: 'Muralla GG', format: 'Round robin', winnerTeamId: T['hollow-crown'].id },
  ]).returning()
  const [wsi, mena] = evs

  type M = [number, typeof wsi, string, string, number?, number?, number?, number?]
  const list: M[] = [
    [5, wsi, 'tidecallers', 'vanta-six'], [8, mena, 'kairos', 'ember'], [26, wsi, 'stormhold', 'red-lantern'], [30, mena, 'ember', 'sunforge'],
    [50, wsi, 'glacier-pact', 'obsidian-order'], [74, wsi, 'vanta-six', 'ironroot'], [98, mena, 'kairos', 'sunforge'],
    [-20, wsi, 'tidecallers', 'stormhold', 13, 11, 92.4, 88.1], [-27, mena, 'ember', 'kairos', 12, 12, 90.6, 87.9],
    [-44, wsi, 'vanta-six', 'red-lantern', 14, 12, 96.2, 89.4], [-52, wsi, 'ironroot', 'glacier-pact', 13, 10, 93.8, 84.0],
    [-70, mena, 'sunforge', 'kairos', 11, 12, 85.1, 88.7], [-96, wsi, 'obsidian-order', 'hollow-crown', 12, 9, 88.3, 80.2],
    [-121, wsi, 'stormhold', 'glacier-pact', 10, 13, 82.6, 91.5], [-150, wsi, 'red-lantern', 'mirewood', 14, 10, 95.0, 83.3],
    [-170, mena, 'ember', 'sunforge', 13, 11, 93.1, 86.0], [-200, wsi, 'ironroot', 'tidecallers', 12, 12, 89.9, 90.4],
  ]
  await db.insert(matches).values(list.map(([h, ev, a, b, sa, sb, da, db_]) => {
    const A = T[a], B = T[b], final = sa != null
    const d = final ? eloDelta(A.elo, B.elo, { starsA: sa!, starsB: sb!, destructionA: da!, destructionB: db_! }) : null
    return {
      eventId: ev.id, teamAId: A.id, teamBId: B.id, startsAt: new Date(now + h * H), endsAt: new Date(now + (h + 24) * H),
      status: final ? 'final' : 'scheduled', round: ev === wsi ? 'Group stage' : 'Round robin',
      starsA: sa ?? null, starsB: sb ?? null, destructionA: da ?? null, destructionB: db_ ?? null,
      attacksA: final ? 10 : null, attacksB: final ? 10 : null, eloDeltaA: d?.deltaA ?? null, eloDeltaB: d?.deltaB ?? null,
    }
  }))
  await db.insert(matches).values({
    eventId: wsi.id, round: 'Upper bracket semifinal', teamAId: T.ironroot.id, teamBId: T.ember.id, featured: true,
    startsAt: new Date(now - 20.8 * H), endsAt: new Date(now + 3.2 * H), status: 'live',
    starsA: 12, starsB: 9, destructionA: 86.4, destructionB: 81.9, attacksA: 7, attacksB: 6, basesA: [3, 3, 2, 2, 2], basesB: [3, 2, 2, 2, null],
  })

  await db.insert(freeAgents).values([
    { name: 'Halcyon', accountTag: '#8QGYL2RC', townHall: 17, region: 'EU', hitRate: 91, discord: 'halcyon.cc', note: 'Queen charge hybrid and root rider. Free evenings CET, English and German.', approved: true },
    { name: 'Saffron', accountTag: '#2YJ09PLU', townHall: 17, region: 'SA', hitRate: 88, discord: 'saffron_war', note: 'Ex-captain of a semi-pro roster. Strong on blimp and lalo. Hindi and English.', approved: true },
    { name: 'Ozzie', accountTag: '#Q0RLV8C2', townHall: 17, region: 'NA', hitRate: 84, discord: 'ozzieattacks', note: 'Looking for a team for the Elixir Cup. Can also scout and plan wars.', approved: true },
    { name: 'Matteo', accountTag: '#VUG82Q9L', townHall: 16, region: 'LATAM', hitRate: 86, discord: 'matteo.gg', note: 'Upgrading to TH17 this month. Spanish and Portuguese.', approved: true },
    { name: 'Rin', accountTag: '#LC9Y2RQG', townHall: 17, region: 'EA', hitRate: 93, discord: 'rin_clash', note: 'Electro dragon and super archer blimp specialist. Available weekends JST.', approved: true },
    { name: 'Faisal', accountTag: '#JPQ0L8YV', townHall: 17, region: 'MENA', hitRate: 89, discord: 'faisal.war', note: 'Played two seasons in MENA league playoffs. Arabic and English.', approved: true },
    { name: 'Newcomer', accountTag: '#P0Q2RRLU', townHall: 16, region: 'EU', hitRate: 79, discord: 'newcomer01', note: 'Sample pending listing, approve or delete it in the admin area.', approved: false },
  ])

  const N = [
    [-1, 'Results', 'Tidecallers knock Stormhold into the lower bracket', 'A perfect triple on base one swung a war that Stormhold led for most of the day.', 'A perfect triple on base one swung a war that Stormhold led for most of the day. Tidecallers finished on 13 stars to 11.\n\nThey now face Vanta Six for a semifinal spot at the Winter Siege Invitational.'],
    [-2, 'Transfers', 'Ember Syndicate sign a fifth attacker ahead of the Masters playoffs', 'The MENA side add depth after a month of playing with a coach in the lineup.', 'The MENA side add depth after a month of playing with a coach in the lineup.\n\nThe new attacker held a 91% hit rate in open qualifiers.'],
    [-4, 'Events', 'Elixir Cup Season 4 opens sign-ups with a $25,000 pool', 'Thirty-two teams will play a Swiss stage before an eight-team bracket.', 'Thirty-two teams will play a Swiss stage before an eight-team bracket.\n\nRegistration closes two weeks before the first war.'],
    [-6, 'Rankings', 'Sunforge climb 27 Elo in a week, the biggest jump in the top ten', 'Two upset wins lifted the South Asian roster to ninth.', 'Two upset wins over higher-ranked teams lifted the South Asian roster to ninth, its best placing this season.'],
    [-9, 'Meta', 'Which armies won the EU Stronghold Series', 'Hybrid and air-heavy attacks made up most three-star hits in the playoffs.', 'Hybrid and air-heavy attacks made up most three-star hits in the playoffs.\n\nGround spam fell out of favour after the last balance change.'],
  ] as const
  await db.insert(news).values(N.map(([d, tag, title, summary, body]) => ({
    tag, title, summary, body, slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60), publishedAt: new Date(now + d * D),
  })))

  console.log(`Seeded ${ts.length} teams, ${ts.length * 6} players, ${evs.length} events, ${list.length + 1} matches.`)
}

main().catch(e => { console.error(e); process.exitCode = 1 }).finally(() => sql.end())
