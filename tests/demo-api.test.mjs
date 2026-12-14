import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

const source = await fs.readFile(new URL('../src/utils/demo-api.js', import.meta.url))
const { demoRequest } = await import('data:text/javascript;base64,' + source.toString('base64'))
const store = new Map()
globalThis.uni = {
  getStorageSync: key => structuredClone(store.get(key)),
  setStorageSync: (key, value) => store.set(key, structuredClone(value))
}
const call = (url, data = {}, method = 'GET') => demoRequest({ url, method, data })

test('sample search accepts whitespace, filters, paginates and reports empty results', async () => {
  const all = await call('/search/poi', { keyword: '  青岛  ', size: 2 })
  assert.equal(all.total, 6)
  assert.equal(all.list.length, 2)
  assert.equal((await call('/search/poi', { keyword: '青岛 海边' })).total, 3)
  assert.notEqual((await call('/search/poi', { keyword: '青岛', size: 2, page: 2 })).list[0].id, all.list[0].id)
  assert.equal((await call('/search/poi', { keyword: '不存在' })).total, 0)
})

test('plan stays out of the library until saved, and can be reopened, cloned and removed', async () => {
  const draft = await call('/plan/generate', {
    destinations: ['青岛'], dateRange: ['2026-12-19', '2026-12-20'],
    travelers: { adults: 2 }, pace: 'relaxed'
  }, 'POST')
  assert.equal(draft.days.length, 2)
  assert.equal(draft.totalBudget, 240)
  assert.equal(draft.days[0].items[0].name, '栈桥')
  assert.equal(draft.days[1].date, '2026-12-20')
  assert.equal((await call('/plan/list', { status: 'planning' })).total, 0)
  assert.equal((await call('/plan/' + draft.id)).title, draft.title)
  await call('/plan/' + draft.id, { status: 'SAVED' }, 'PUT')
  assert.equal((await call('/plan/list', { status: 'planning' })).total, 1)
  const cloned = await call('/plan/' + draft.id + '/clone', {}, 'POST')
  assert.notEqual(cloned.id, draft.id)
  assert.equal(cloned.status, 'saved')
  assert.equal((await call('/plan/list', { status: 'traveled' })).total, 0)
  await call('/plan/' + draft.id, {}, 'DELETE')
  await assert.rejects(call('/plan/' + draft.id), /未在此浏览器找到/)
  await call('/plan/' + cloned.id, {}, 'DELETE')
  assert.equal((await call('/plan/list')).total, 0)
})

test('rejects unsupported destinations, date ranges and writes to real features', async () => {
  await assert.rejects(call('/plan/generate', { destinations: ['北京'] }, 'POST'), /示例城市/)
  await assert.rejects(call('/plan/generate', { destinations: ['杭州', '青岛'] }, 'POST'), /示例城市/)
  await assert.rejects(call('/plan/generate', { destinations: ['青岛'], dateRange: ['2026-12-20', '2026-12-19'] }, 'POST'), /1 到 3 天/)
  await assert.rejects(call('/social/companion', { text: '试用' }, 'POST'), /未开放/)
})
