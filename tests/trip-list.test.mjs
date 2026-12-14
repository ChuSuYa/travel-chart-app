import test from 'node:test'
import assert from 'node:assert/strict'
import { useTripList } from '../src/pages/trips/useTripList.mjs'

function setup() {
  const calls = []
  const state = useTripList(params => new Promise((resolve, reject) => {
    calls.push({ params, resolve, reject })
  }))
  return { state, calls }
}

const trips = (count, first = 1) => Array.from({ length: count }, (_, i) => ({ id: i + first }))

test('the latest tab wins even when an older request resolves last with the same tab key', async () => {
  const { state, calls } = setup()
  const oldPlanning = state.reload('planning')
  const traveled = state.reload('traveled')
  const newPlanning = state.reload('planning')

  assert.deepEqual(calls.map(({ params }) => params), ['planning', 'traveled', 'planning']
    .map(status => ({ status, page: 1, size: 20 })))

  calls[1].reject(new Error('stale tab failure'))
  await traveled
  assert.equal(state.initialError.value, false)
  assert.equal(state.loading.value, true)

  const records = trips(2)
  calls[2].resolve({ records, total: 2 })
  await newPlanning
  calls[0].resolve({ records: trips(20, 100), total: 100 })
  await oldPlanning

  assert.deepEqual(state.list.value, records)
  assert.equal(state.hasMore.value, false)
  assert.equal(state.loading.value, false)
})

test('refresh invalidates an append; stale completion cannot stop the refresh spinner', async () => {
  const { state, calls } = setup()
  const initial = state.reload('planning')
  calls[0].resolve({ records: trips(20), total: 40 })
  await initial

  const append = state.loadMore('planning')
  await state.loadMore('planning')
  assert.equal(calls.length, 2)

  const refresh = state.reload('planning', { refresh: true })
  assert.equal(state.refresherTriggered.value, true)
  assert.equal(state.loadingMore.value, false)
  await state.loadMore('planning')
  assert.equal(calls.length, 3)

  calls[1].resolve({ records: trips(20, 21), total: 40 })
  await append
  assert.deepEqual(state.list.value, [])
  assert.equal(state.loading.value, true)
  assert.equal(state.refresherTriggered.value, true)

  const records = trips(3, 101)
  calls[2].resolve({ records, total: 3 })
  await refresh
  assert.deepEqual(state.list.value, records)
  assert.equal(state.refresherTriggered.value, false)
})

test('a tab change clears the refresh state and ignores the previous refresh error', async () => {
  const { state, calls } = setup()
  const refresh = state.reload('planning', { refresh: true })
  const switchTab = state.reload('shared')
  assert.equal(state.refresherTriggered.value, false)

  calls[1].resolve({ records: [], total: 0 })
  await switchTab
  calls[0].reject(new Error('stale refresh error'))
  await refresh
  assert.equal(state.initialError.value, false)
  assert.equal(state.loadMoreError.value, false)
  assert.equal(state.loading.value, false)
})

test('initial failure can be retried from page one and is separate from a successful empty list', async () => {
  const { state, calls } = setup()
  const initial = state.reload('planning')
  calls[0].reject(new Error('offline'))
  await initial

  assert.equal(state.initialError.value, true)
  assert.equal(state.loading.value, false)
  await state.loadMore('planning')
  assert.equal(calls.length, 1)

  const retry = state.reload('planning')
  assert.equal(calls[1].params.page, 1)
  calls[1].resolve({ records: [], total: 0 })
  await retry
  assert.equal(state.initialError.value, false)
  assert.equal(state.hasMore.value, false)
  assert.deepEqual(state.list.value, [])
})

test('an append failure retains existing trips and retries the same page, then stops at total', async () => {
  const { state, calls } = setup()
  const initial = state.reload('planning')
  const records = trips(20)
  calls[0].resolve({ records, total: 40 })
  await initial

  const append = state.loadMore('planning')
  calls[1].reject(new Error('offline'))
  await append
  assert.equal(state.loadingMore.value, false)
  assert.equal(state.loadMoreError.value, true)
  assert.deepEqual(state.list.value, records)

  const retry = state.loadMore('planning')
  assert.equal(calls[1].params.page, 2)
  assert.equal(calls[2].params.page, 2)
  calls[2].resolve({ records: trips(20, 21), total: 40 })
  await retry
  assert.equal(state.loadMoreError.value, false)
  assert.equal(state.hasMore.value, false)
  assert.deepEqual(state.list.value, trips(40))
  await state.loadMore('planning')
  assert.equal(calls.length, 3)
})

test('uses the page length fallback for array responses without a total', async () => {
  const { state, calls } = setup()
  const initial = state.reload('planning')
  calls[0].resolve(trips(20))
  await initial
  assert.equal(state.hasMore.value, true)

  const append = state.loadMore('planning')
  calls[1].resolve(trips(1, 21))
  await append
  assert.equal(state.hasMore.value, false)
  assert.deepEqual(state.list.value, trips(21))
})
