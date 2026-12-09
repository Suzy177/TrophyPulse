import { getLive, getResults, getUpcoming, type MatchView } from '@/lib/queries'

const shape = (m: MatchView) => ({
  id: m.id, status: m.status, startsAt: m.startsAt, endsAt: m.endsAt, event: m.eventName, round: m.round,
  teamA: { slug: m.a.slug, name: m.a.name, stars: m.starsA, destruction: m.destructionA, eloDelta: m.eloDeltaA },
  teamB: { slug: m.b.slug, name: m.b.name, stars: m.starsB, destruction: m.destructionB, eloDelta: m.eloDeltaB },
})

export async function GET() {
  const [live, upcoming, results] = await Promise.all([getLive(), getUpcoming(20), getResults(20)])
  return Response.json({ live: live.map(shape), upcoming: upcoming.map(shape), results: results.map(shape) })
}
