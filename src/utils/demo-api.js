/**
 * H5 trial only. All values are local examples, not live travel information.
 * No login, network calls, geolocation, analytics, or server-side writes.
 */
const STORAGE_KEY = 'travelchart_h5_demo_v1'
const DAY_MS = 86400000
export const demoMaxDays = 3
const cityData = {
  青岛: [
    ['栈桥', '沿海步道，适合安排一段不赶时间的海边散步。', '海边'],
    ['小鱼山', '从老城步行上坡，换一个角度看看海和红瓦屋顶。', '老城'],
    ['八大关', '按自己的节奏走走街巷，预留休息和补水时间。', '漫步'],
    ['五四广场', '将海边广场作为滨海半日行程的集合点。', '海边'],
    ['奥帆中心', '海岸线步行路线示例，实际活动以现场公告为准。', '海边'],
    ['信号山', '老城高处的观景地，出发前确认开放情况。', '老城']
  ],
  杭州: [
    ['西湖', '从一段湖边步道开始，不必一天走完整圈。', '湖景'],
    ['太子湾公园', '公园漫步，花季出行请提前确认开放安排。', '自然'],
    ['中国茶叶博物馆', '用于茶文化行程的示例，出发前查询开放信息。', '博物馆'],
    ['河坊街', '老街小吃与步行体验，可作为半日行程收尾。', '老城'],
    ['运河拱宸桥', '沿运河走一段，适合放慢节奏。', '漫步'],
    ['孤山', '把湖畔展馆和步行路线安排在同一段时间。', '湖景']
  ],
  成都: [
    ['人民公园', '茶馆与公园散步，适合当作抵达后的第一站。', '漫步'],
    ['杜甫草堂', '以园林和人文为主，实际入园信息请另行确认。', '人文'],
    ['成都博物馆', '室内展馆备选，出发前以场馆官网为准。', '博物馆'],
    ['望江楼公园', '以竹林和江边步行为主，适合轻松路线。', '自然'],
    ['宽窄巷子', '老街散步与餐饮示例，繁忙时段可灵活绕行。', '老城'],
    ['文殊院', '可把周边步行与午餐安排在同一片区。', '人文']
  ]
}
export const demoPreviewCities = Object.keys(cityData)
const cityEmoji = { 青岛: '🌊', 杭州: '🍃', 成都: '🐼' }
const cityCode = { 青岛: 'qingdao', 杭州: 'hangzhou', 成都: 'chengdu' }
const pois = Object.entries(cityData).flatMap(([city, locations]) =>
  locations.map(([name, description, tag], i) => ({ id: `${cityCode[city]}-${i + 1}`, city, name, description, tag }))
)

export function getDemoPoi(id) {
  return pois.find(poi => poi.id === id) || null
}

function readPlans() {
  const saved = uni.getStorageSync(STORAGE_KEY)
  return Array.isArray(saved) ? saved : []
}

function writePlans(plans) {
  uni.setStorageSync(STORAGE_KEY, plans)
}

function putPlan(plan) {
  writePlans([plan, ...readPlans().filter(item => item.id !== plan.id)])
  return plan
}

function getPlan(id) {
  const plan = readPlans().find(item => item.id === id)
  if (!plan) throw new Error('未在此浏览器找到该演示行程，可返回首页重新创建。')
  return plan
}

function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function calendarDay(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(date)) return NaN
  const value = Date.parse(date + 'T00:00:00Z')
  return Number.isFinite(value) && new Date(value).toISOString().slice(0, 10) === date ? value : NaN
}

export function demoCalendarSpan(start, end = start) {
  return (calendarDay(end) - calendarDay(start)) / DAY_MS + 1
}

function normalizeDateRange(range, requestedDays) {
  const startDay = Array.isArray(range) ? range[0] : range?.start
  const endDay = Array.isArray(range) ? range[1] : range?.end
  const suppliedStart = calendarDay(startDay)
  if ((startDay && !Number.isFinite(suppliedStart)) || (endDay && !Number.isFinite(calendarDay(endDay)))) {
    throw new Error('请选择有效的出行日期。')
  }
  const start = Number.isFinite(suppliedStart) ? suppliedStart : calendarDay(localDate())
  const days = requestedDays ?? (endDay ? (calendarDay(endDay) - start) / DAY_MS + 1 : Number.isFinite(suppliedStart) ? 1 : 2)
  if (!Number.isInteger(days) || days < 1 || days > demoMaxDays) throw new Error('试用版支持 1 到 3 天的单城行程。')
  const dateAt = offset => new Date(start + offset * DAY_MS).toISOString().slice(0, 10)
  return { dayCount: days, dateRange: { start: dateAt(0), end: dateAt(days - 1) }, dateAt }
}

function makePlan(input, previous = null) {
  const fromText = demoPreviewCities.find(city => String(input.freeText || '').includes(city))
  const destinations = Array.isArray(input.destinations) ? input.destinations.filter(Boolean) : []
  const requestedPoi = getDemoPoi(input.pinnedPoiId ?? previous?.pinnedPoiId)
  const city = destinations[0] || requestedPoi?.city || fromText || previous?.destinations[0]
  if (destinations.length > 1 || !Object.hasOwn(cityData, city || '')) {
    throw new Error('试用版请选一个示例城市：青岛、杭州或成都。')
  }
  const { dayCount, dateRange, dateAt } = normalizeDateRange(input.dateRange || previous?.dateRange, input.dayCount)
  const rawPace = input.pace || previous?.pace || 'relaxed'
  const pace = ({ compact: 'intense', extreme: 'fast' })[rawPace] || rawPace
  const stopsPerDay = pace === 'relaxed' ? 1 : 2
  const travelerCount = input.travelers
    ? Math.max(1, Object.values(input.travelers).reduce((sum, n) => sum + (Number(n) || 0), 0))
    : previous?.travelerCount || 1
  const pinnedPoi = requestedPoi?.city === city ? requestedPoi : null
  const cityPois = pois.filter(poi => poi.city === city)
  const orderedPois = pinnedPoi ? [pinnedPoi, ...cityPois.filter(poi => poi.id !== pinnedPoi.id)] : cityPois
  const days = Array.from({ length: dayCount }, (_, i) => {
    const stops = orderedPois.slice(i * 2, i * 2 + stopsPerDay)
    const items = stops.map(({ id: poiId, name, description }, j) => ({
      poiId, name, title: name, type: 'play', description, duration: j ? '约 1 小时' : '约 1.5 小时', time: j ? '14:30' : '09:30',
      tips: '演示路线；实际开放和交通请另行核对。'
    }))
    items.splice(1, 0, { name: '就近午餐', title: '就近午餐', type: 'food', _mealType: 'lunch', time: '12:30', cost: 60, description: '每人 ¥60 的示例餐费，不是实时报价。' })
    return { day: i + 1, dayNumber: i + 1, city, date: dateAt(i), title: stops[0].name, dayBudget: travelerCount * 60, items }
  })
  const id = previous?.id || `demo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
  return putPlan({
    id, planId: id, title: `${city} ${dayCount} 日示例行程`,
    status: previous?.status || 'draft', destinations: [city], pace, dayCount,
    dateRange, travelerCount, days, pinnedPoiId: pinnedPoi?.id || '', pinnedPoiName: pinnedPoi?.name || '', totalBudget: travelerCount * 60 * dayCount, perDayBudget: travelerCount * 60,
    budgetBreakdown: { dining: travelerCount * 60 * dayCount },
    createdAt: previous?.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString()
  })
}

function paginate(items, data) {
  const page = Math.max(1, Math.floor(Number(data.page)) || 1)
  const size = Math.max(1, Math.min(50, Math.floor(Number(data.size)) || 20))
  return { list: items.slice((page - 1) * size, page * size), total: items.length }
}

function normalizeSearchPart(value) {
  return String(value ?? '').normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s]/gu, '')
}

export async function demoRequest({ url, method = 'GET', data = {} }) {
  if (url === '/search/poi' && method === 'GET') {
    const terms = String(data.keyword || '').normalize('NFKC').trim().split(/\s+/).map(normalizeSearchPart).filter(Boolean)
    const items = terms.length ? pois.filter(poi => {
      const [name, city, tag, description] = [poi.name, poi.city, poi.tag, poi.description].map(normalizeSearchPart)
      return terms.every(term =>
        [name, city, tag, description, city + name, name + city, city + tag].some(field => field.includes(term))
      )
    }) : []
    return paginate(items, data)
  }
  if (url === '/plan/generate' || url === '/plan/generate/free-text') return makePlan(data)
  if (url === '/plan/list') {
    const plans = readPlans().filter(item => item.status === 'saved' && (!data.status || data.status === 'planning'))
    const { list, total } = paginate(plans, data)
    return { records: list, total }
  }
  const idMatch = /^\/plan\/(demo-[a-z0-9-]+)(?:\/(clone|regenerate|weather))?$/.exec(url)
  if (idMatch) {
    const [, id, action] = idMatch
    const plan = getPlan(id)
    if (action === 'weather') return null
    if (action === 'clone' && method === 'POST') {
      const copy = makePlan({ destinations: plan.destinations, dateRange: plan.dateRange, pace: plan.pace, pinnedPoiId: plan.pinnedPoiId, travelers: { adults: plan.travelerCount } })
      return putPlan({ ...copy, title: plan.title.replace(/（副本）$/, '') + '（副本）', status: 'saved' })
    }
    if (action === 'regenerate' && method === 'POST') return makePlan(data, plan)
    if (!action && method === 'PUT') return putPlan({ ...plan, status: 'saved', updatedAt: new Date().toISOString() })
    if (!action && method === 'DELETE') {
      writePlans(readPlans().filter(item => item.id !== id))
      return null
    }
    if (!action && method === 'GET') return plan
  }
  if (url === '/home/banners') return { banners: [] }
  if (url === '/home/categories') return { categories: [] }
  if (url === '/home/recommends') return { recommends: [] }
  if (url === '/social/discover/feed') return { banners: [], categories: [], records: [] }
  if (url === '/social/discover/trending') return demoPreviewCities.map(city => ({ id: city, city, emoji: cityEmoji[city] }))
  if (url === '/social/discover/top-shared' || url === '/social/companion/list') return { records: [] }
  if (url === '/social/inspiration') return { value: 0 }
  if (url === '/user/info' && method === 'GET') return { nickname: '本地试用', userId: 'demo-local' }
  if (url === '/traveler/list') return []
  if (url.startsWith('/weather/') && method === 'GET') return null
  throw new Error('此功能在试用版中未开放。试用不会连接线上服务。')
}
