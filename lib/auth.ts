import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const COOKIE = 'trophypulse_admin'

function token(password: string) {
  return createHmac('sha256', password).update('trophypulse-admin-session-v1').digest('hex')
}

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

export function passwordMatches(input: string) {
  const pw = process.env.ADMIN_PASSWORD
  return !!pw && safeEqual(token(input), token(pw))
}

export async function startSession() {
  const jar = await cookies()
  jar.set(COOKIE, token(process.env.ADMIN_PASSWORD!), {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 14,
  })
}

export async function endSession() {
  (await cookies()).delete(COOKIE)
}

export async function isAdmin() {
  const pw = process.env.ADMIN_PASSWORD
  if (!pw) return false
  const value = (await cookies()).get(COOKIE)?.value
  return !!value && safeEqual(value, token(pw))
}

/** Call at the top of every admin page and server action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect('/admin/login')
}
