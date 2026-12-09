import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

type DB = ReturnType<typeof drizzle<typeof schema>>
const g = globalThis as unknown as { pg?: ReturnType<typeof postgres>; db?: DB }

function init(): DB {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.')
  // prepare:false keeps it compatible with transaction poolers (Supabase, Neon pooler, PgBouncer)
  g.pg ??= postgres(url, { prepare: false, max: 5 })
  return (g.db ??= drizzle(g.pg, { schema }))
}

/** Connects on first use, so builds and imports work without a database. */
export const db = new Proxy({} as DB, {
  get(_, prop) {
    const real = init()
    return Reflect.get(real, prop, real)
  },
})

export async function closeDb() {
  await g.pg?.end()
}
