import dayjs from 'dayjs'

/** 格式化日期 */
export function formatDate(date, format = 'YYYY-MM-DD') {
  return dayjs(date).format(format)
}

/** 格式化日期范围 */
export function formatDateRange(start, end) {
  return `${dayjs(start).format('MM.DD')} - ${dayjs(end).format('MM.DD')}`
}

/** 计算天数 */
export function calcDays(start, end) {
  return dayjs(end).diff(dayjs(start), 'day') + 1
}

/** 预算档位映射 */
export const budgetLevels = {
  economy: { label: '经济', range: '人均 2000-4000 元', min: 2000, max: 4000 },
  comfort: { label: '舒适', range: '人均 4000-8000 元', min: 4000, max: 8000 },
  luxury:  { label: '奢华', range: '人均 8000+ 元', min: 8000, max: 99999 }
}

/** 主题配置 */
export const themeOptions = [
  { key: 'honeymoon', label: '蜜月', icon: 'heart' },
  { key: 'history',   label: '历史', icon: 'bookmark' },
  { key: 'outdoor',   label: '户外', icon: 'map' },
  { key: 'food',      label: '美食', icon: 'fork-spoon' },
  { key: 'family',    label: '亲子', icon: 'people' },
  { key: 'instagram', label: '打卡', icon: 'camera' },
  { key: 'relax',     label: '放松', icon: 'coffee' }
]

/** 游玩项目配置 */
export const activityOptions = {
  eat:   ['米其林', '街头小吃', '菜市场', '素食友好', '自助餐', '私房菜'],
  drink: ['精酿啤酒', '酒庄品鉴', '夜店', '茶道', '咖啡探店', '清酒'],
  play:  ['博物馆', '潜水', '徒步', '演出', '手作体验', '跳伞', '滑雪', '冲浪'],
  fun:   ['SPA', '购物', '旅拍', 'Citywalk', '骑行', '温泉']
}

/** 节奏配置 */
export const paceOptions = [
  { key: 'relaxed',  label: '轻松慢游', desc: '每天3-4个景点 · 轻松不赶路' },
  { key: 'compact',  label: '充实紧凑', desc: '每天5-7个景点 · 行程满满' },
  { key: 'extreme',  label: '极限打卡', desc: '每天7+个景点 · 特种兵模式' }
]

/** 住宿配置 */
export const accommodationTypes = [
  { label: '酒店', value: 'hotel' },
  { label: '民宿', value: 'bnb' },
  { label: '青旅', value: 'hostel' }
]

export const accommodationLocations = [
  { label: '市中心', value: 'center' },
  { label: '景区旁', value: 'scenic' },
  { label: '交通枢纽', value: 'transit' }
]

/** 行程状态 */
export const planStatusMap = {
  planning: { label: '规划中', color: '#1A73E8' },
  traveled: { label: '已出行', color: '#10B981' },
  shared:   { label: '已分享', color: '#F59E0B' }
}

/** 防抖 */
export function debounce(fn, delay = 300) {
  let timer = null
  return function (...args) {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => fn.apply(this, args), delay)
  }
}

/** 节流 */
export function throttle(fn, delay = 300) {
  let last = 0
  return function (...args) {
    const now = Date.now()
    if (now - last >= delay) {
      last = now
      fn.apply(this, args)
    }
  }
}
