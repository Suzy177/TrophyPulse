import 'server-only'
import { eq, sql } from 'drizzle-orm'
import { db } from './db'
import { eloDelta } from './elo'
import { matches, teams } from './schema'

export type MatchInput = Omit<typeof matches.$inferInsert, 'id' | 'eloDeltaA' | 'eloDeltaB'>

/**
 * Creates or updates a match and keeps team Elo in step.
 * Any Elo change from an earlier save of the same match is reverted first,
 * then a ranked match marked final applies a fresh change.
 */
export async function saveMatch(id: number | null, input: MatchInput) {
  return db.transaction(async tx => {
    if (id) {
      const [old] = await tx.select().from(matches).where(eq(matches.id, id)).for('update')
      if (old?.eloDeltaA != null && old.eloDeltaB != null) {
        await tx.update(teams).set({ elo: sql`${teams.elo} - ${old.eloDeltaA}` }).where(eq(teams.id, old.teamAId))
        await tx.update(teams).set({ elo: sql`${teams.elo} - ${old.eloDeltaB}` }).where(eq(teams.id, old.teamBId))
      }
    }
    let eloDeltaA: number | null = null, eloDeltaB: number | null = null
    const complete = input.starsA != null && input.starsB != null
    if (input.status === 'final' && input.ranked !== false && complete && input.teamAId !== input.teamBId) {
      const [a] = await tx.select({ elo: teams.elo }).from(teams).where(eq(teams.id, input.teamAId))
      const [b] = await tx.select({ elo: teams.elo }).from(teams).where(eq(teams.id, input.teamBId))
      const d = eloDelta(a.elo, b.elo, { starsA: input.starsA!, starsB: input.starsB!, destructionA: input.destructionA ?? 0, destructionB: input.destructionB ?? 0 })
      eloDeltaA = d.deltaA; eloDeltaB = d.deltaB
      await tx.update(teams).set({ elo: sql`${teams.elo} + ${eloDeltaA}` }).where(eq(teams.id, input.teamAId))
      await tx.update(teams).set({ elo: sql`${teams.elo} + ${eloDeltaB}` }).where(eq(teams.id, input.teamBId))
    }
    const values = { ...input, eloDeltaA, eloDeltaB }
    if (id) {
      await tx.update(matches).set(values).where(eq(matches.id, id))
      return id
    }
    const [row] = await tx.insert(matches).values(values).returning({ id: matches.id })
    return row.id
  })
}

export async function deleteMatch(id: number) {
  await db.transaction(async tx => {
    const [old] = await tx.select().from(matches).where(eq(matches.id, id)).for('update')
    if (!old) return
    if (old.eloDeltaA != null && old.eloDeltaB != null) {
      await tx.update(teams).set({ elo: sql`${teams.elo} - ${old.eloDeltaA}` }).where(eq(teams.id, old.teamAId))
      await tx.update(teams).set({ elo: sql`${teams.elo} - ${old.eloDeltaB}` }).where(eq(teams.id, old.teamBId))
    }
    await tx.delete(matches).where(eq(matches.id, id))
  })
}
