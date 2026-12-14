import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { BACKUP_MAX_BYTES, exportTrips, restoreTrips } from '../redesign/journey-backup.mjs'

const source = await readFile(new URL('../src/utils/demo-api.js', import.meta.url))
const { demoRequest } = await import('data:text/javascript;base64,' + source.toString('base64'))
const storage = new Map()
const storageKey = 'travelchart_h5_demo_v1'
globalThis.uni = {
  getStorageSync: key => structuredClone(storage.get(key)),
  setStorageSync: (key, data) => storage.set(key, structuredClone(data))
}
const call = (url, method = 'GET', data = {}) => demoRequest({ url, method, data })
async function makeTrip(city, pace, pin = '') {
  const generated = await call('/plan/generate', 'POST', {
    destinations: [city], pace, dateRange: ['2028-02-28', '2028-03-01'], travelers: { adults: 2, children: 1 }, pinnedPoiId: pin
  })
  return call('/plan/' + generated.id, 'PUT')
}
const sample = await makeTrip('青岛', 'intense', 'qingdao-5')
const backup = exportTrips([sample])
const changed = (patch = {}) => ({ ...structuredClone(sample), ...patch })
const withId = id => changed({ id, planId: id })
function invalid(raw) {
  const original = structuredClone(sample)
  const local = [original]
  assert.throws(() => restoreTrips(local, raw), err =>
    !!err.message && !!err.messageEn && !err.message.includes('private-data'))
  assert.deepEqual(local, [sample])
}

test('saved demo trips cross a leap day and reopen, clone and regenerate through the H5 API', async () => {
  const trips = [sample, await makeTrip('杭州', 'relaxed'), await makeTrip('成都', 'fast', 'chengdu-6')]
  const restored = restoreTrips([], exportTrips(trips))
  assert.deepEqual(restored, { plans: trips, added: 3, skipped: 0, conflicts: 0 })
  assert.notEqual(restored.plans[0].days, sample.days)
  uni.setStorageSync(storageKey, restored.plans)
  assert.deepEqual((await call('/plan/list')).records, trips)
  assert.equal((await call('/plan/' + sample.id + '/clone', 'POST')).pinnedPoiName, '奥帆中心')
  const regenerated = await call('/plan/' + sample.id + '/regenerate', 'POST', { dayCount: 1 })
  assert.equal(regenerated.days[0].items[0].poiId, 'qingdao-5')
})

test('first H5 release without pin fields or POI IDs round-trips losslessly', () => {
  const old = changed()
  delete old.pinnedPoiId
  delete old.pinnedPoiName
  for (const day of old.days) for (const item of day.items) delete item.poiId
  assert.deepEqual(restoreTrips([], '\uFEFF' + exportTrips([old])).plans, [old])
})

test('projects only saved trip fields and never reads storage, contacts a service or persists a preview', () => {
  const oldUni = globalThis.uni
  const oldFetch = globalThis.fetch
  const trip = changed({ token: 'private-data', profile: { email: 'private-data' } })
  trip.days[0].items[0].authorization = trip.dateRange.refreshToken = trip.budgetBreakdown.password = 'private-data'
  const draft = changed({ status: 'draft', title: 'private-data' })
  const deny = () => assert.fail('unexpected I/O')
  try {
    globalThis.uni = { getStorageSync: deny, setStorageSync: deny }
    globalThis.fetch = deny
    const raw = exportTrips([trip, draft])
    assert.equal(raw.includes('private-data'), false)
    assert.deepEqual(restoreTrips([], raw).plans, [sample])
    assert.throws(() => exportTrips([draft]), /没有/)
    assert.equal(trip.token, 'private-data')
  } finally {
    globalThis.uni = oldUni
    globalThis.fetch = oldFetch
  }
})

test('rejects malformed, over-limit and unrelated files before merge, including UTF-8 byte overflows', () => {
  for (const value of [null, {}, true, '', 'null', '[]', '{"private-data":', JSON.stringify([sample]),
    ' '.repeat(BACKUP_MAX_BYTES + 1), '行'.repeat(Math.floor(BACKUP_MAX_BYTES / 3) + 1)]) invalid(value)
  for (const patch of [
    { version: 2 }, { version: '1' }, { format: 'other' }, { auth: 'private-data' },
    { plans: [] }, { plans: {} }, { plans: [null] }, { plans: [sample, sample] }, { plans: Array(501).fill({}) }
  ]) invalid(JSON.stringify({ ...JSON.parse(backup), ...patch }))
  invalid(backup.replace('"plans":', '"__proto__":{"polluted":true},"plans":'))
  assert.equal({}.polluted, undefined)
})

test('all-or-nothing validation of nested records, IDs, dates, budgets, pins and city data', () => {
  for (const mutate of [
    p => { p.status = 'draft' }, p => { p.id = p.planId = 'demo-../x' }, p => { p.planId = 'demo-other' },
    p => { p.title = '<img onerror=alert(1)>' }, p => { p.title = 'x'.repeat(121) },
    p => { p.travelerCount = '3' }, p => { p.destinations = ['__proto__'] }, p => { p.destinations = ['北京'] },
    p => { p.dateRange.start = '2028-02-31' }, p => { p.days[1].date = '2028-02-30' },
    p => { p.dayCount = 4 }, p => { p.totalBudget++ }, p => { p.budgetBreakdown = null },
    p => { p.pinnedPoiId = 'hangzhou-1' }, p => { p.days[1].items[0].poiId = 'qingdao-99' },
    p => { p.days[0].items[0].description = { html: 'private-data' } },
    p => { p.days[0].items[0].constructor = { prototype: true } },
    p => { p.days[0].items[1].cost = -60 }, p => { p.days[0].items = [null] },
    p => { p.days[0].items[1].token = 'private-data' }, p => { p.days[0].items[0].tips = 'x'.repeat(241) },
    p => { p.profile = { auth: 'private-data' } }, p => { p.updatedAt = false }
  ]) {
    const data = JSON.parse(backup)
    const edited = withId('demo-new')
    mutate(edited)
    data.plans.push(edited)
    invalid(JSON.stringify(data))
  }
})

test('non-destructive conflicts keep drafts, reserve other incoming IDs and do not multiply on repeated import', async () => {
  const local = [changed({ status: 'draft', title: '本地草稿' }), withId('demo-unrelated')]
  const snapshot = structuredClone(local)
  const reserved = withId(sample.id + '-restored-1')
  reserved.title = '另一份'
  const raw = exportTrips([sample, reserved])
  const merged = restoreTrips(local, raw)
  assert.deepEqual(merged, restoreTrips(local, raw))
  assert.deepEqual(local, snapshot)
  assert.deepEqual(merged.plans.slice(2), snapshot)
  assert.deepEqual([merged.added, merged.conflicts, merged.skipped], [2, 1, 0])
  const [copy] = merged.plans
  assert.equal(copy.id, sample.id + '-restored-2')
  assert.equal(copy.planId, copy.id)
  assert.deepEqual(restoreTrips(merged.plans, raw), { plans: merged.plans, added: 0, skipped: 2, conflicts: 0 })
  uni.setStorageSync(storageKey, merged.plans)
  assert.deepEqual(await call('/plan/' + copy.id), copy)
})

test('equivalent records ignore key order; a changed trip gets a new ID without overwriting local edits', () => {
  const local = Object.fromEntries(Object.entries(sample).reverse())
  assert.equal(restoreTrips([local], backup).skipped, 1)
  local.title = '另一条路线'
  const result = restoreTrips([local], backup)
  assert.equal(result.conflicts, 1)
  assert.equal(result.plans[1].title, '另一条路线')
  assert.equal(result.plans[0].title, sample.title)
  assert.deepEqual(restoreTrips([], exportTrips(result.plans)).plans, result.plans)
})

test('distinct same-content versions survive a transfer, even after a second ID collision', () => {
  const original = withId('demo-one')
  const prior = withId('demo-one-restored-1')
  const raw = exportTrips([original, prior])
  assert.deepEqual(restoreTrips([], raw).plans, [original, prior])
  const existing = [{ ...original, status: 'draft' }, { ...prior, title: '本地修改' }]
  const result = restoreTrips(existing, raw)
  assert.deepEqual(result.plans.map(p => p.id), ['demo-one-restored-2', 'demo-one-restored-3', 'demo-one', 'demo-one-restored-1'])
  assert.equal(result.conflicts, 2)
  assert.equal(restoreTrips(result.plans, raw).skipped, 2)
  assert.deepEqual(restoreTrips([], exportTrips(result.plans)).plans, result.plans.filter(p => p.status === 'saved'))
})

test('every current sample stop can be selected as a pinned start and restored', async () => {
  for (const city of ['青岛', '杭州', '成都']) {
    const { list } = await call('/search/poi', 'GET', { keyword: city })
    for (const place of list) {
      const trip = await makeTrip(city, 'moderate', place.id)
      assert.deepEqual(restoreTrips([], exportTrips([trip])).plans, [trip], place.id)
    }
  }
})
