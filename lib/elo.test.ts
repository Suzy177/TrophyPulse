import { test } from 'node:test'
import assert from 'node:assert/strict'
import { eloDelta, expected, outcome } from './elo'

const r = (starsA: number, starsB: number, destructionA = 90, destructionB = 90) => ({ starsA, starsB, destructionA, destructionB })

test('stars decide the winner', () => {
  assert.equal(outcome(r(13, 11)), 1)
  assert.equal(outcome(r(10, 12)), 0)
})

test('destruction breaks a star tie, exact tie is a draw', () => {
  assert.equal(outcome(r(12, 12, 91.2, 88)), 1)
  assert.equal(outcome(r(12, 12, 80, 88)), 0)
  assert.equal(outcome(r(12, 12, 90, 90)), 0.5)
})

test('equal ratings swing half of K', () => {
  assert.equal(expected(2000, 2000), 0.5)
  assert.deepEqual(eloDelta(2000, 2000, r(14, 10)), { deltaA: 16, deltaB: -16 })
})

test('upsets move more than expected wins', () => {
  const upset = eloDelta(1800, 2200, r(13, 12)).deltaA
  const favourite = eloDelta(2200, 1800, r(13, 12)).deltaA
  assert.ok(upset > 25 && favourite < 5, `${upset} ${favourite}`)
})
