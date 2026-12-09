export const K = 32

type Result = { starsA: number; starsB: number; destructionA: number; destructionB: number }

/** 1 if side A won, 0 if B won, 0.5 for an exact tie. Stars decide, destruction breaks ties. */
export function outcome(r: Result): number {
  if (r.starsA !== r.starsB) return r.starsA > r.starsB ? 1 : 0
  if (r.destructionA !== r.destructionB) return r.destructionA > r.destructionB ? 1 : 0
  return 0.5
}

export function expected(ratingA: number, ratingB: number): number {
  return 1 / (1 + 10 ** ((ratingB - ratingA) / 400))
}

/** Rating change for each side. Zero-sum, so deltaB is always -deltaA. */
export function eloDelta(ratingA: number, ratingB: number, r: Result, k = K): { deltaA: number; deltaB: number } {
  const deltaA = Math.round(k * (outcome(r) - expected(ratingA, ratingB)))
  return { deltaA, deltaB: -deltaA }
}
