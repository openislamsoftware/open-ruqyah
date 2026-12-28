import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initialReview, readReview, recordVisit, reviewNote, reviewTrip } from '../src/lib/reviewCore.ts'

test('only count returning home after time in a feature', () => {
  const visit = reviewTrip()
  assert.equal(visit('home', 0), false)
  visit('feature', 1)
  assert.equal(visit('home', 15000), false)
  visit('feature', 16000)
  visit('skip', 20000)
  assert.equal(visit('home', 60000), false)
  visit('feature', 61000)
  assert.equal(visit('home', 76000), true)
  assert.equal(visit('home', 80000), false)
})

test('two visits on two dates, at most one request', () => {
  const one = recordVisit(initialReview, 'A')
  assert.equal(one.eligible, false)
  assert.equal(recordVisit(one.next, 'A').eligible, false)
  const two = recordVisit(readReview(one.next), 'B')
  assert.equal(two.eligible, true)
  assert.equal(recordVisit({ ...two.next, asked: true }, 'C').eligible, false)
  assert.equal(readReview({ ...two.next, visits: 3, asked: true }).asked, true)
  assert.equal(readReview(null).asked, true)
  assert.doesNotMatch(reviewNote(Date.UTC(2027, 1, 1)), /first/)
})
