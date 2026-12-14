import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { runInNewContext } from 'node:vm'
import { createHash } from 'node:crypto'
import { landmarks, coverCity, coverPhoto } from '../redesign/landmarks.mjs'

const source = await readFile(new URL('../redesign/appearance.js', import.meta.url), 'utf8')
function setup(saved, dark, storageWorks = true) {
  const dataset = {}
  const store = new Map(saved ? [['travelchart_atlas_theme', saved]] : [])
  const pref = { matches: dark, addEventListener(type, fn) { this.listener = fn } }
  const window = { matchMedia: () => pref }
  runInNewContext(source, {
    window,
    document: { documentElement: { dataset }, querySelector: () => null },
    localStorage: {
      getItem(key) { if (!storageWorks) throw Error('blocked'); return store.get(key) },
      setItem(key, value) { if (!storageWorks) throw Error('blocked'); store.set(key, value) }
    }
  })
  return { api: window.atlasAppearance, pref, store, dataset }
}

test('initial theme follows the device until a choice is saved, then survives reload', () => {
  const { api, pref, dataset, store } = setup('invalid', true)
  assert.equal(dataset.theme, 'dark')
  const changes = []
  api.subscribe(next => changes.push(next))
  pref.matches = false; pref.listener()
  assert.equal(dataset.theme, 'light')
  api.set('dark')
  api.set('bogus')
  pref.listener()
  assert.equal(dataset.theme, 'dark')
  assert.deepEqual(changes, ['light', 'dark'])
  assert.equal(setup(store.get('travelchart_atlas_theme'), false).api.theme, 'dark')
})
test('theme still works for the session when browser storage is blocked', () => {
  const { api, dataset } = setup('light', false, false)
  api.set('dark')
  assert.equal(dataset.theme, 'dark')
})
test('five covers have different real day/night assets and licenses', async () => {
  const assets = new URL('../redesign/assets/landmarks/', import.meta.url)
  const credits = JSON.parse(await readFile(new URL('credits.json', assets), 'utf8'))
  assert.deepEqual(Object.keys(landmarks), ['shanghai', 'hangzhou', 'beijing', 'qingdao', 'chengdu'])
  assert.equal(coverCity('__proto__'), 'shanghai')
  const seen = new Set()
  for (const [city, scene] of Object.entries(landmarks)) {
    assert.notDeepEqual(scene.light, scene.dark)
    for (const theme of ['light', 'dark']) {
      const path = city + '-' + theme
      assert.equal(coverPhoto(city, theme), './assets/landmarks/' + path + '.webp')
      const record = credits[path]
      assert.ok(record.author && record.title && record.license)
      assert.equal(new URL(record.source).hostname, 'commons.wikimedia.org')
      const img = await readFile(new URL(path + '.webp', assets))
      assert.equal(img.subarray(8, 12).toString(), 'WEBP')
      assert.ok(img.length < 275_000)
      seen.add(createHash('sha256').update(img).digest('hex'))
    }
  }
  assert.equal(seen.size, 10)
  assert.equal(landmarks.shanghai.poi, undefined)
  assert.equal(landmarks.beijing.poi, undefined)
})
