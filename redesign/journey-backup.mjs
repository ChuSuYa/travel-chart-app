// File format v1: only saved trial itineraries. No access to storage, files,
// accounts or the network. The caller previews the merge before persisting it.
export const BACKUP_MAX_BYTES = 2 * 1024 * 1024
const MAX_TRIPS = 500
const FORMAT = 'travelchart.trips'
const cities = new Map([
  ['青岛', ['qingdao', '栈桥', '小鱼山', '八大关', '五四广场', '奥帆中心', '信号山']],
  ['杭州', ['hangzhou', '西湖', '太子湾公园', '中国茶叶博物馆', '河坊街', '运河拱宸桥', '孤山']],
  ['成都', ['chengdu', '人民公园', '杜甫草堂', '成都博物馆', '望江楼公园', '宽窄巷子', '文殊院']]
])

function fail(message, messageEn) {
  throw Object.assign(new Error(message), { messageEn })
}

function check(valid) {
  if (!valid) fail('行程数据不完整或格式有误，未更改本地行程。', 'Invalid trip data. Your local trips were not changed.')
}

function checkSize(raw) {
  if (raw.length > BACKUP_MAX_BYTES || new TextEncoder().encode(raw).length > BACKUP_MAX_BYTES) {
    fail('备份文件不能超过 2 MiB。', 'The backup must be 2 MiB or smaller.')
  }
}

// Never spread untrusted records. Project known fields on export, reject any
// extra keys (including __proto__) on import, and give equality a stable order.
function fields(value, names, strict) {
  check(value && typeof value === 'object' && !Array.isArray(value))
  const keys = names.split(' ')
  check(keys.every(k => Object.hasOwn(value, k)))
  if (strict) check(Object.keys(value).length === keys.length)
  return Object.fromEntries(keys.map(k => [k, value[k]]))
}

const text = (v, max) => typeof v === 'string' && v.length <= max && v.trim() && !/[<>\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(v)
const instant = v => typeof v === 'string' && v.length === 24 && Number.isFinite(Date.parse(v)) && new Date(v).toISOString() === v
// Reserve space for a stable suffix so conflict IDs stay routable and bounded.
const family = id => id.replace(/-restored-[1-9]\d{0,11}$/, '')
const validId = id => typeof id === 'string' && id.length <= 96 && /^demo-[a-z0-9-]{1,67}$/.test(family(id))

function project(value, strict) {
  // The original H5 release predated pins and did not record POI IDs.
  const legacy = !Object.hasOwn(value ?? {}, 'pinnedPoiId')
  const plan = fields(value, 'id planId title status destinations pace dayCount dateRange travelerCount days totalBudget perDayBudget budgetBreakdown createdAt updatedAt' +
    (legacy ? '' : ' pinnedPoiId pinnedPoiName'), strict)
  check(plan.status === 'saved' && validId(plan.id) && plan.id === plan.planId && text(plan.title, 120))
  check(instant(plan.createdAt) && instant(plan.updatedAt))
  check(Array.isArray(plan.destinations) && plan.destinations.length === 1)
  const [city] = plan.destinations
  check(cities.has(city) && ['relaxed', 'moderate', 'intense', 'fast'].includes(plan.pace))
  plan.destinations = [city]
  const locations = cities.get(city)
  const n = plan.dayCount
  check(Number.isInteger(n) && n >= 1 && n <= 3 && Array.isArray(plan.days) && plan.days.length === n)
  check(Number.isInteger(plan.travelerCount) && plan.travelerCount >= 1 && plan.travelerCount <= 999)
  plan.budgetBreakdown = fields(plan.budgetBreakdown, 'dining', strict)
  check(plan.perDayBudget === plan.travelerCount * 60 && plan.totalBudget === n * plan.perDayBudget &&
    plan.budgetBreakdown.dining === plan.totalBudget)
  plan.dateRange = fields(plan.dateRange, 'start end', strict)
  const { start, end } = plan.dateRange
  check(typeof start === 'string' && /^\d{4}-\d\d-\d\d$/.test(start) && instant(start + 'T00:00:00.000Z'))
  const dateAt = i => new Date(Date.parse(start) + i * 86400000).toISOString().slice(0, 10)
  check(end === dateAt(n - 1) && !end.startsWith('+'))
  const seen = new Set()
  plan.days = Array.from(plan.days, (value, i) => {
    const day = fields(value, 'day dayNumber city date title dayBudget items', strict)
    check(day.day === i + 1 && day.dayNumber === day.day && day.city === city && day.date === dateAt(i))
    check(day.dayBudget === plan.perDayBudget && Array.isArray(day.items) && day.items.length === (plan.pace === 'relaxed' ? 2 : 3))
    day.items = Array.from(day.items, (value, j) => {
      const meal = j === 1
      const item = fields(value, 'name title type description time ' + (meal ? '_mealType cost' : legacy ? 'duration tips' : 'poiId duration tips'), strict)
      check(text(item.description, 400) && item.title === item.name && item.time === ['09:30', '12:30', '14:30'][j])
      if (meal) {
        check(item.type === 'food' && item._mealType === 'lunch' && item.name === '就近午餐' && item.cost === 60)
      } else {
        const index = locations.indexOf(item.name)
        check(item.type === 'play' && index > 0 && !seen.has(index) && text(item.duration, 40) && text(item.tips, 240))
        check(legacy || item.poiId === locations[0] + '-' + index)
        seen.add(index)
      }
      return item
    })
    check(day.title === day.items[0].name)
    return day
  })
  const first = plan.days[0].items[0]
  check(legacy || (plan.pinnedPoiId === '' && plan.pinnedPoiName === '') ||
    (plan.pinnedPoiId === first.poiId && plan.pinnedPoiName === first.name))
  return plan
}

function validateList(plans, strict) {
  check(Array.isArray(plans))
  if (!plans.length) fail('没有可备份或恢复的已保存行程。', 'There are no saved trips to back up or restore.')
  if (plans.length > MAX_TRIPS) fail('每份备份最多包含 500 条行程。', 'A backup can hold up to 500 trips.')
  const result = Array.from(plans, p => project(p, strict))
  check(new Set(result.map(p => p.id)).size === result.length)
  return result
}

export function exportTrips(plans) {
  check(Array.isArray(plans))
  const saved = validateList(plans.filter(p => p?.status === 'saved'), false)
  const raw = JSON.stringify({ format: FORMAT, version: 1, plans: saved })
  checkSize(raw)
  return raw
}

function parseTrips(raw) {
  check(typeof raw === 'string')
  checkSize(raw)
  let data
  try { data = JSON.parse(raw.replace(/^\uFEFF/, '')) }
  catch { fail('无法读取 JSON，请选择途划备份文件。', 'Cannot read JSON. Select a TravelChart backup.') }
  const backup = fields(data, 'format version plans', true)
  if (backup.format !== FORMAT || backup.version !== 1) {
    fail('不支持此备份格式或版本。', 'Unsupported backup format or version.')
  }
  return validateList(backup.plans, true)
}

export function restoreTrips(plans, rawText) {
  const incoming = parseTrips(rawText)
  check(Array.isArray(plans) && plans.every(p => validId(p?.id)))
  const occupied = new Set(plans.map(p => p.id))
  const reserved = new Set(incoming.map(p => p.id))
  const additions = []
  let conflicts = 0
  // Only compare against pre-existing records. Two distinct IDs from one
  // backup must both survive, even when their trip contents are identical.
  const key = p => JSON.stringify({ ...p, id: family(p.id), planId: '' })
  const exact = new Map()
  const priorCopies = new Map()
  for (const local of plans) {
    if (local.status !== 'saved') continue
    let fingerprint
    try { fingerprint = key(project(local, false)) }
    catch { continue } // Keep incompatible local records untouched.
    exact.set(local.id, fingerprint)
    if (family(local.id) !== local.id && !reserved.has(local.id)) {
      priorCopies.set(fingerprint, (priorCopies.get(fingerprint) || 0) + 1)
    }
  }
  for (const trip of incoming) {
    const fingerprint = key(trip)
    if (exact.get(trip.id) === fingerprint) continue
    if (priorCopies.get(fingerprint)) {
      priorCopies.set(fingerprint, priorCopies.get(fingerprint) - 1)
      continue
    }
    if (occupied.has(trip.id)) {
      const base = family(trip.id) + '-restored-'
      let i = 1
      while (occupied.has(base + i) || reserved.has(base + i)) i++
      trip.id = trip.planId = base + i
      conflicts++
    }
    additions.push(trip)
    occupied.add(trip.id)
  }
  return { plans: [...additions, ...plans], added: additions.length, skipped: incoming.length - additions.length, conflicts }
}
