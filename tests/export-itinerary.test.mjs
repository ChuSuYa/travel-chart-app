import test from 'node:test'
import assert from 'node:assert/strict'
import { itineraryToText } from '../src/utils/export-itinerary.mjs'

test('lists the visible dates and kept places in order without private data', () => {
  const priv = 'secret-not-for-export'
  const result = itineraryToText({
    title: '青岛 2 日示例行程', destinations: ['青岛'], id: 'demo-private-id', extraNotes: priv,
    days: [
      { date: '2027-01-02', city: '青岛', items: [{ time: '09:30', name: '奥帆中心' }, { time: '12:30', name: '就近午餐' }] },
      { date: '2027-01-03', city: '青岛', items: [{ time: '09:30', title: '八大关' }] }
    ]
  })
  assert.match(result, /第 1 天 · 2027-01-02 · 青岛\n  • 09:30 奥帆中心/)
  assert.match(result, /第 2 天 · 2027-01-03 · 青岛\n  • 09:30 八大关/)
  assert.match(result, /地点和时间为示例/)
  assert.ok(!result.includes(priv))
  assert.ok(!result.includes('demo-private-id'))
})

test('uses a safe default title, flattens control characters, and handles missing data', () => {
  assert.equal(itineraryToText(null), '')
  assert.equal(itineraryToText({ title: '空' }, []), '')
  const result = itineraryToText({}, [
    { date: 'not-a-date', city: '成都\n主城区', items: [{ name: '人民\t公园' }, {}] },
    null
  ])
  assert.match(result, /途划示例行程/)
  assert.match(result, /第 1 天 · 成都 主城区\n  • 人民 公园/)
  assert.match(result, /第 2 天\n  暂无安排/)
  assert.ok(!result.includes('not-a-date'))
})
