import { getDemoPoi } from './demo-api.js'

// Keys are stable IDs from the trial API, not translated display names.
export const cities = { 青岛: 'Qingdao', 杭州: 'Hangzhou', 成都: 'Chengdu' }
const translations = {
  'qingdao-1': ['Zhanqiao Pier', 'Coast', 'Follow the seafront promenade out to the pier and look back at the old town.'],
  'qingdao-2': ['Xiaoyushan Park', 'Old town', 'Climb from the old streets for a view of the red rooftops and the sea.'],
  'qingdao-3': ['Badaguan', 'Walk', 'Wander along tree-lined avenues and pause for a break in the shade.'],
  'qingdao-4': ['May Fourth Square', 'Coast', 'Meet at the waterfront square before a half-day walk along the coast.'],
  'qingdao-5': ['Olympic Sailing Center', 'Coast', 'Walk beside the marina and check local notices for any changes to access.'],
  'qingdao-6': ['Signal Hill', 'Old town', 'Look out over the old town from the hilltop. Check opening times before you go.'],
  'hangzhou-1': ['West Lake', 'Lakeside', 'Pick a stretch of shoreline to explore rather than trying to walk the whole lake.'],
  'hangzhou-2': ['Taiziwan Park', 'Nature', 'Take a stroll in the park. Check admission arrangements during flower season.'],
  'hangzhou-3': ['China National Tea Museum', 'Museum', 'Set aside time for tea culture and check the museum schedule before visiting.'],
  'hangzhou-4': ['Hefang Street', 'Old town', 'End a morning of exploring with a snack along this historic street.'],
  'hangzhou-5': ['Gongchen Bridge', 'Walk', 'Slow down for a walk along the Grand Canal by the stone bridge.'],
  'hangzhou-6': ['Solitary Hill', 'Lakeside', 'Combine a lakeside walk with a stop at a nearby gallery.'],
  'chengdu-1': ['People’s Park', 'Walk', 'Ease into Chengdu with a pot of tea and a walk through the park.'],
  'chengdu-2': ['Du Fu Thatched Cottage', 'Culture', 'Explore the gardens and the life of the poet. Check entry details before you go.'],
  'chengdu-3': ['Chengdu Museum', 'Museum', 'Keep an indoor option in mind and check the museum’s hours before visiting.'],
  'chengdu-4': ['Wangjianglou Park', 'Nature', 'Follow a quiet path through the bamboo and along the river.'],
  'chengdu-5': ['Kuanzhai Alleys', 'Old town', 'Explore the old lanes and try a local snack. Take a detour if it gets crowded.'],
  'chengdu-6': ['Wenshu Monastery', 'Culture', 'Pair a visit with a walk through the neighborhood and lunch nearby.']
}
const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s]/gu, '')
export const places = Object.entries(translations).map(([id, [name, tag, description]]) => {
  const poi = getDemoPoi(id)
  const en = { name, tag, description }
  const fields = [poi.name, poi.tag, poi.description, name, tag, description]
  const city = [poi.city, cities[poi.city]]
  const index = [...city, ...fields, ...city.flatMap(c => fields.flatMap(f => [c + f, f + c]))].map(normalize)
  return { ...poi, en, index }
})
export const placeById = id => places.find(place => place.id === id)

export function searchPlaces(city, text) {
  const terms = text.trim().split(/\s+/).map(normalize).filter(Boolean)
  if (text.trim() && !terms.length) return []
  return places.filter(p => (!city || p.city === city) && terms.every(t => p.index.some(f => f.includes(t))))
}

// The Uni H5 client wraps non-string values in {type,data}. Preserve that
// envelope on writes and never silently replace unrecognizable local data.
export const storageAdapter = {
  getStorageSync(key) {
    const raw = localStorage.getItem(key)
    if (raw == null) return []
    const parsed = JSON.parse(raw)
    const plans = Array.isArray(parsed) ? parsed : parsed?.type === 'object' && parsed.data
    if (!Array.isArray(plans) || plans.some(p => !p || typeof p.id !== 'string')) {
      throw new Error('Unexpected trial storage format')
    }
    return plans
  },
  setStorageSync(key, data) {
    localStorage.setItem(key, JSON.stringify({ type: 'object', data }))
  }
}
