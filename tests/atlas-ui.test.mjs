import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const toModule = value => 'data:text/javascript;base64,' + Buffer.from(value).toString('base64')
const demo = await readFile(new URL('../src/utils/demo-api.js', import.meta.url), 'utf8')
const atlas = (await readFile(new URL('../redesign/atlas.js', import.meta.url), 'utf8'))
  .replace("'./demo-api.js'", JSON.stringify(toModule(demo)))
const { cities, places, searchPlaces, storageAdapter } = await import(toModule(atlas))

test('all curated locations are present and searchable in both languages', () => {
  assert.equal(Object.keys(cities).length, 3)
  assert.equal(places.length, 18)
  assert.equal(new Set(places.map(place => place.id)).size, places.length)
  for (const place of places) {
    assert.ok(place.en.name && place.en.tag && place.en.description)
    assert.ok(searchPlaces(place.city, place.name).some(result => result.id === place.id))
    assert.ok(searchPlaces(place.city, place.en.name).some(result => result.id === place.id))
  }
  assert.ok(searchPlaces('', '青岛奥帆中心').some(x => x.id === 'qingdao-5'))
  assert.ok(searchPlaces('', 'QingdaoOlympicSailingCenter').some(x => x.id === 'qingdao-5'))
  assert.equal(searchPlaces('杭州', 'Olympic Sailing Center').length, 0)
})

test('old UniApp envelopes and raw arrays interoperate without damaging other data', () => {
  const rows = [{ id: 'demo-example-one', status: 'saved' }]
  const map = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: key => map.get(key) ?? null,
      setItem: (key, value) => map.set(key, value)
    }
  })
  const key = 'travelchart_h5_demo_v1'
  map.set('untouched', 'outside the itinerary collection')
  assert.deepEqual(storageAdapter.getStorageSync(key), [])
  map.set(key, JSON.stringify({ type: 'object', data: rows }))
  assert.deepEqual(storageAdapter.getStorageSync(key), rows)
  map.set(key, JSON.stringify(rows))
  assert.deepEqual(storageAdapter.getStorageSync(key), rows)
  storageAdapter.setStorageSync(key, rows)
  assert.deepEqual(JSON.parse(map.get(key)), { type: 'object', data: rows })
  assert.equal(map.get('untouched'), 'outside the itinerary collection')
  map.set(key, 'corrupted saved data')
  assert.throws(() => storageAdapter.getStorageSync(key))
  assert.equal(map.get(key), 'corrupted saved data')
  delete globalThis.localStorage
})

test('discovery ships a distinct locally hosted photograph and source for each place', async () => {
  const photoRoot = new URL('../redesign/assets/photos/', import.meta.url)
  const credits = JSON.parse(await readFile(new URL('credits.json', photoRoot), 'utf8'))
  assert.deepEqual(Object.keys(credits).sort(), places.map(p => p.id).sort())
  const files = await Promise.all(places.map(async ({ id, en }) => {
    const record = credits[id]
    assert.equal(record.en, en.name)
    assert.equal(new URL(record.source).hostname, 'commons.wikimedia.org')
    assert.ok(record.author && record.title && /^CC(0| BY(?:-SA)? )/.test(record.license))
    assert.equal(new URL(record.licenseUrl).hostname, 'creativecommons.org')
    const file = await readFile(new URL(id + '.webp', photoRoot))
    assert.equal(file.subarray(0, 4).toString(), 'RIFF')
    assert.equal(file.subarray(8, 12).toString(), 'WEBP')
    assert.ok(file.length > 1000 && file.length < 140_000)
    return file
  }))
  assert.equal(new Set(files.map(file => file.toString('base64'))).size, places.length)
})
