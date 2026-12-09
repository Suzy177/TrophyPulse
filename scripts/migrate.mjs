// Applies SQL migrations from ./drizzle. Runs automatically when the Docker container starts.
import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'
import postgres from 'postgres'

const url = process.env.DATABASE_URL
if (!url) { console.error('DATABASE_URL is not set'); process.exit(1) }
for (let i = 1; ; i++) {
  const sql = postgres(url, { max: 1, onnotice: () => {} })
  try {
    await migrate(drizzle(sql), { migrationsFolder: './drizzle' })
    console.log('Database is up to date')
    await sql.end()
    break
  } catch (e) {
    await sql.end().catch(() => {})
    if (i >= 15) throw e
    console.log(`Waiting for database (${e.code ?? e.message})...`)
    await new Promise(r => setTimeout(r, 2000))
  }
}
