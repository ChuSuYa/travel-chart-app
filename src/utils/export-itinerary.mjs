function line(value) {
  return typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim() : ''
}

function calendarLabel(value) {
  const date = line(value)
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : ''
}

/** Export the visible itinerary only, never account data, notes or storage metadata. */
export function itineraryToText(plan, days = plan?.days) {
  if (!plan || !Array.isArray(days) || days.length === 0) return ''
  const output = [line(plan.title) || '途划示例行程']
  const cityList = Array.isArray(plan.destinations) ? plan.destinations.map(line).filter(Boolean) : []
  if (cityList.length) output.push('目的地：' + cityList.join('、'))
  for (const [index, day] of days.entries()) {
    const dateAndCity = [calendarLabel(day?.date), line(day?.city)].filter(Boolean).join(' · ')
    output.push('', `第 ${index + 1} 天${dateAndCity ? ' · ' + dateAndCity : ''}`)
    const items = Array.isArray(day?.items) ? day.items : []
    let stops = 0
    for (const item of items) {
      const name = line(item?.name) || line(item?.title)
      if (!name) continue
      const time = line(item?.time)
      output.push(`  • ${time ? time + ' ' : ''}${name}`)
      stops++
    }
    if (!stops) output.push('  暂无安排')
  }
  output.push('', '来自途划试用版。地点和时间为示例，出行前请自行核对。')
  return output.join('\n')
}
