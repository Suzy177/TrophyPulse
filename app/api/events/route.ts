import { getEvents } from '@/lib/queries'
import { eventStatus } from '@/lib/format'

export async function GET() {
  const events = await getEvents()
  return Response.json(events.map(e => ({ ...e, status: eventStatus(e) })))
}
