import { getTeams, getWeekChange } from '@/lib/queries'

export async function GET() {
  const [teams, week] = await Promise.all([getTeams(), getWeekChange()])
  return Response.json(teams.map((t, i) => ({
    rank: i + 1, slug: t.slug, name: t.name, tag: t.tag, region: t.region, elo: t.elo, eloWeekChange: week.get(t.id) ?? 0,
    earnings: t.earnings, seasonPoints: t.seasonPoints, monthPoints: t.monthPoints,
  })))
}
