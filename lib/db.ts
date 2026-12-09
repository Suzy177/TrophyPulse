import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

const globalForDb = globalThis as unknown as { pg?: ReturnType<typeof postgres> }

function client() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.')
  // prepare:false keeps it compatible with transaction poolers (Supabase, Neon pooler, PgBouncer)
  return postgres(url, { prepare: false, max: 5 })
}

const sql = globalForDb.pg ?? client()
if (process.env.NODE_ENV !== 'production') globalForDb.pg = sql

export const db = drizzle(sql, { schema })
export { sql }
