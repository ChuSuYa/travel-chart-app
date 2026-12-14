import { demoRequest, demoMaxDays } from './demo-api.js'
import { cities, places, placeById, searchPlaces, storageAdapter } from './atlas.js'
import { landmarks, coverCity, coverPhoto } from './landmarks.mjs'

window.uni = storageAdapter
const $ = selector => document.querySelector(selector)
const main = $('#main')
const dialog = $('dialog')
const appearance = window.atlasAppearance
const coverKey = 'travelchart_atlas_cover'
let activeCover = coverCity()
try { activeCover = coverCity(localStorage.getItem(coverKey)) } catch {}
const langKey = 'travelchart_atlas_lang'
const requestedLang = new URL(location.href).searchParams.get('lang')
let lang = 'zh'
try { lang = localStorage.getItem(langKey) === 'en' ? 'en' : 'zh' } catch {}
if (['zh', 'en'].includes(requestedLang)) lang = requestedLang
const t = (zh, en) => lang === 'en' ? en : zh
const cityName = city => Object.hasOwn(cities, city) ? t(city, cities[city]) : t('未知城市', 'Unknown city')
const local = p => t(p, p.en)
const esc = value => String(value).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c])
const api = (url, method = 'GET', data = {}) => demoRequest({ url, method, data })
const planURL = id => '/plan/' + id
const validId = id => /^demo-[a-z0-9-]+$/.test(id)
const state = { city: '', query: '', expanded: false, form: null, page: 1 }
const paths = {
  logo: 'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3z M9 3v5m0 7v3m6-12v2m0 7v6 M5 14c1-5 8 1 13-5m-3 0h3v3',
  explore: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M16.5 7.5l-3 6-6 3 3-6z',
  create: 'M12 5v14M5 12h14',
  library: 'M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-5-7 5z',
  settings: 'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  copy: 'M8 8h12v13H8zM4 16H3V3h12v1',
  delete: 'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
  lang: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.4 1.4m12.8 12.8 1.4 1.4m0-15.6-1.4 1.4M5.6 18.4l-1.4 1.4',
  moon: 'M20.7 15.2A9 9 0 0 1 8.8 3.3 9 9 0 1 0 20.7 15.2Z'
}
const icon = name => `<svg class="icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
const link = (href, text, type = 'primary') => `<a class="btn ${type}" href="#${href}">${text}</a>`
const art = (id, cls = '') => `<img class="${cls}" src="./assets/${id}.svg" alt="">`
// Discovery imagery is real photography. The itinerary artwork stays illustrative.
const placePhoto = (p, index, featured) => `<img class="place-photo" src="./assets/photos/${p.id}.webp"
      alt="${esc(t('实景：', 'Photograph of ') + local(p).name)}" width="800" height="400"
      loading="${featured && index === 0 ? 'eager' : 'lazy'}" decoding="async">`
const pageHead = (kicker, title, intro) => `<header class="page-head"><div class="eyebrow">${kicker}</div><h1>${title}</h1><p>${intro}</p></header>`
const empty = (title, body, action = '') => `<div class="empty panel"><h2>${title}</h2><p>${body}</p>${action}</div>`
const createLink = () => link('create', t('创建行程', 'Plan a trip') + icon('arrow'))
const notice = () => t('示例数据 · 行程仅保存在当前浏览器', 'Sample data · Trips stored only in this browser')
const choices = (values, active, key, cls = 'choice') => Object.entries(values).map(([value, label]) =>
  `<button type="button" class="${cls}" data-${key}="${esc(value)}" aria-pressed="${String(active) === value}">${label}</button>`).join('')

let toastTimer
function toast(message) {
  clearTimeout(toastTimer)
  const el = $('#toast')
  el.hidden = false
  el.textContent = message
  toastTimer = setTimeout(() => { el.hidden = true }, 3200)
}
const storageError = () => t('无法读写本地行程。请检查浏览器存储权限和剩余空间。', 'Cannot access trips. Check browser storage permissions and available space.')

function frame(page) {
  const nav = { explore: t('探索', 'Explore'), create: t('创建行程', 'Create'), library: t('行程库', 'Library'), settings: t('设置', 'Settings') }
  const current = page === 'edit' ? 'create' : page === 'plan' ? 'library' : page
  document.documentElement.lang = t('zh-CN', 'en')
  document.title = (page === 'plan' ? t('行程详情', 'Itinerary') : nav[current]) + ' · TravelChart'
  $('.skip-link').textContent = t('跳至正文', 'Skip to content')
  $('.header-inner').innerHTML = `<a class="brand" href="#explore">${icon('logo')}<span>TravelChart</span></a>
    <nav class="main-nav" aria-label="${t('主导航', 'Main')}">${Object.entries(nav).map(([id, title]) =>
      `<a href="#${id}" ${current === id ? 'aria-current="page"' : ''}>${icon(id)}<span>${title}</span></a>`).join('')}</nav>
    <div class="header-actions"><button class="theme-switch" type="button" data-action="toggle-theme" aria-label="${t('暗夜主题', 'Dark theme')}"></button>
    <button class="lang-switch" data-lang="${t('en', 'zh')}" aria-label="${t('Switch to English', '切换到中文')}">${icon('lang')}${t('EN', '中文')}</button></div>`
  $('.site-footer').innerHTML = `<span>TravelChart</span><span>${notice()}</span><a href="./photo-credits.html">${t('照片来源', 'Photo credits')}</a>`
  paintTheme()
}

function paintTheme() {
  const dark = appearance.theme === 'dark'
  const toggle = $('.theme-switch')
  if (toggle) {
    toggle.setAttribute('aria-pressed', String(dark))
    toggle.innerHTML = icon(dark ? 'moon' : 'sun') + `<span>${dark ? t('暗夜', 'Night') : t('明亮', 'Light')}</span>`
  }
  document.querySelectorAll('.theme-options [data-theme]').forEach(el =>
    el.setAttribute('aria-pressed', String(el.dataset.theme === appearance.theme)))
}

function paintCover() {
  const photo = $('#landmark-photo')
  if (!photo) return
  const mode = appearance.theme
  const scene = landmarks[activeCover]
  const caption = t(...scene[mode])
  const name = t(scene.zh, scene.en)
  photo.dataset.coverCity = activeCover
  photo.src = coverPhoto(activeCover, mode)
  photo.alt = t(name + '：' + caption, name + ': ' + caption)
  $('#landmark-city').textContent = name
  $('#landmark-caption').textContent = caption
  $('#landmark-mode').textContent = mode === 'dark' ? t('夜景', 'After dark') : t('日景', 'Daylight')
  document.querySelectorAll('[data-cover]').forEach(el =>
    el.setAttribute('aria-pressed', String(el.dataset.cover === activeCover)))
}

appearance.subscribe(() => { paintTheme(); paintCover() })

function explore() {
  main.innerHTML = `<section class="landmark" aria-label="${t('城市地标封面', 'City landmarks')}">
    <figure class="landmark-frame">
      <img id="landmark-photo" width="1440" height="750" fetchpriority="high" decoding="async" alt="">
      <figcaption class="landmark-overlay">
        <div class="landmark-copy" aria-live="polite" aria-atomic="true">
          <div class="landmark-kicker">${t('途划 · 城市图册', 'TravelChart · City atlas')} <span id="landmark-mode"></span></div>
          <h1 id="landmark-city"></h1><p id="landmark-caption"></p>
        </div><button type="button" class="btn landmark-cta" data-action="browse">${t('探索试用路线', 'Explore sample trips')}</button>
      </figcaption>
    </figure>
    <div class="landmark-rail" role="group" aria-label="${t('切换城市封面', 'Choose a city cover')}">
      ${choices(Object.fromEntries(Object.entries(landmarks).map(([id, scene]) => [id, t(scene.zh, scene.en)])), activeCover, 'cover', 'landmark-tab')}
    </div></section>
    <section class="discovery" aria-labelledby="discovery-title">
      <div class="section-head"><div><div class="eyebrow">${t('试用规划 · 青岛、杭州、成都', 'Trip planning · Qingdao, Hangzhou, Chengdu')}</div>
      <h2 id="discovery-title" tabindex="-1">${t('从哪里出发？', 'Where to start?')}</h2>
      <p class="discovery-hint">${t('点选一个景点，把它设为行程首站。', 'Choose a place as the first stop on your trip.')}</p></div>
      <label class="search-bar">${icon('search')}<input type="search" id="search" maxlength="80" value="${esc(state.query)}" placeholder="${t('搜索城市、地点或主题', 'Search cities, places or themes')}" aria-label="${t('搜索示例地点', 'Search sample places')}"></label></div>
      <div class="filters">${choices({ '': t('全部', 'All'), ...Object.fromEntries(Object.keys(cities).map(c => [c, cityName(c)])) }, state.city, 'filter', 'chip')}</div>
      <div id="results" aria-live="polite"></div></section>`
  $('#landmark-photo').addEventListener('load', ({ target }) => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      target.animate?.([{ opacity: .65 }, { opacity: 1 }], { duration: 250, easing: 'ease-out' })
    }
  })
  paintCover()
  results()
}

function results() {
  const matches = searchPlaces(state.city, state.query)
  const featured = !state.city && !state.query.trim() && !state.expanded
  const list = featured ? ['hangzhou', 'qingdao', 'chengdu'].map(city => placeById(landmarks[city].poi)) : matches
  $('#results').innerHTML = !list.length ? empty(t('没有匹配的地点', 'No matching places'),
    t('换个关键词，或清除筛选查看全部示例。', 'Try another keyword or clear filters to see all places.'),
    `<button class="btn secondary" data-action="reset">${t('清除筛选', 'Clear filters')}</button>`) :
    `<div class="place-grid">${list.map((p, index) => `<a class="place-card place-entry" href="#create/${p.id}"
      aria-label="${esc(t('以' + local(p).name + '为首站', 'Start at ' + local(p).name))}">${placePhoto(p, index, featured)}
      <div class="place-body"><div class="meta">${cityName(p.city)} · ${local(p).tag}</div>
      <h3>${local(p).name}</h3><p>${local(p).description}</p></div>
      </a>`).join('')}</div>
    ${featured ? `<div class="more"><button class="btn secondary" data-action="all">${t('查看全部 18 个地点', 'View all 18 places')}</button></div>` : ''}`
}

const dayCount = n => t(`${n} 天`, `${n} day${n === 1 ? '' : 's'}`)
const travelers = n => t(`${n} 人`, `${n} traveler${n === 1 ? '' : 's'}`)
const cityOptions = () => Object.fromEntries(Object.keys(cities).map(c => [c, cityName(c)]))
const pinned = form => placeById(form.pin) || places.find(p => p.city === form.city)
const field = (label, id, input) => `<div class="field"><label class="field-label" for="${id}">${label}</label>${input}</div>`
const group = (label, options) => `<div class="field" role="group" aria-label="${label}"><span class="field-label">${label}</span><div class="options">${options}</div></div>`
function newForm(poi, plan) {
  const today = new Date()
  const date = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
  return {
    city: plan?.destinations[0] || poi?.city || '青岛',
    pin: plan?.pinnedPoiId || poi?.id || '', days: plan?.dayCount || 2,
    pace: plan?.pace === 'relaxed' ? 'relaxed' : 'moderate',
    count: plan?.travelerCount || 1, start: plan?.dateRange.start || date,
    edit: plan?.id, saved: plan?.status === 'saved'
  }
}

function planner() {
  const f = state.form
  const days = Array.from({ length: demoMaxDays }, (_, i) => [i + 1, dayCount(i + 1)])
  const pace = { relaxed: t('慢游 · 每天 1 站', 'Slow · 1 stop/day'), moderate: t('经典 · 每天 2 站', 'Classic · 2 stops/day') }
  main.innerHTML = pageHead(t('行程规划', 'Trip planner'), f.edit ? t('调整行程', 'Adjust your route') : t('创建行程', 'Plan a trip'),
    f.saved ? t('重新生成将更新已保存的行程。如需保留原版，请先复制。', 'Regenerating updates this saved trip. Make a copy first to keep the original.') :
      t('选择一个城市，安排 1 至 3 天的示例行程。', 'Choose one city and plan a sample trip of one to three days.')) +
    `<div class="split"><form id="planner" class="panel">
      ${group(t('目的地', 'Destination'), choices(cityOptions(), f.city, 'city'))}
      ${group(t('行程天数', 'Length'), choices(Object.fromEntries(days), f.days, 'days'))}
      <div class="field-row">
        ${field(t('出发日期', 'Start date'), 'start', `<input id="start" type="date" required min="0001-01-01" max="9999-12-29" value="${esc(f.start)}">`)}
        ${field(t('出行人数', 'Travelers'), 'count', `<input id="count" type="number" inputmode="numeric" min="1" max="99" required value="${esc(f.count)}">`)}
      </div>
      ${group(t('旅行节奏', 'Pace'), choices(pace, f.pace, 'pace'))}
      ${field(t('指定首站', 'First stop'), 'pin', `<select id="pin"><option value="">${t('按默认路线安排', 'Use the suggested route')}</option>
        ${places.filter(p => p.city === f.city).map(p => `<option value="${p.id}" ${p.id === f.pin ? 'selected' : ''}>${local(p).name}</option>`).join('')}</select>`)}
      <div class="actions"><button type="submit" class="btn primary">${f.edit ? t('重新生成', 'Regenerate') : t('生成行程', 'Build itinerary')}${icon('arrow')}</button>
        ${link(f.edit ? 'plan/' + f.edit : 'explore', t('取消', 'Cancel'), 'secondary')}</div>
      </form><aside class="panel summary" aria-live="polite"></aside></div>`
  summary()
}

function summary() {
  const f = state.form
  const place = pinned(f)
  $('.summary').innerHTML = `${art(place.id)}<div class="eyebrow">${t('首站', 'Starting point')} · ${cityName(f.city)}</div>
    <h2>${local(place).name}</h2><p>${local(place).description}</p>
    <div class="meta">${dayCount(f.days)} · ${travelers(Number(f.count))}</div>`
}

function title(plan) {
  if (!hasRoute(plan)) return t('旧版行程', 'Legacy trip')
  const city = cityName(plan.destinations[0])
  const n = Number(plan.dayCount)
  const copy = String(plan.title).endsWith('（副本）') ? t('（副本）', ' (copy)') : ''
  return esc(t(`${city} ${n} 日游`, `${n} day${n === 1 ? '' : 's'} in ${city}`) + copy)
}
const hasRoute = plan => Object.hasOwn(cities, plan.destinations?.[0]) && plan.dateRange?.start &&
  Array.isArray(plan.days) && plan.days.length && plan.days.every(day => Array.isArray(day?.items) && day.items.length)
const metadata = plan => !hasRoute(plan) ? t('数据不完整', 'Incomplete trip') : esc([plan.dateRange.start, plan.dayCount > 1 ? plan.dateRange.end : null].filter(Boolean).join(' → ')) +
  ' · ' + travelers(Number(plan.travelerCount))
function resolveStop(item, city) {
  return placeById(item?.poiId) || places.find(p => p.city === city && p.name === item?.name) ||
    { id: 'coast', name: '旧版地点', description: '地点资料不可用。', en: { name: 'Legacy stop', description: 'Location information unavailable.' } }
}
function firstStop(plan) {
  return resolveStop(plan.days?.[0]?.items?.[0], plan.destinations?.[0])
}
function controls(plan) {
  const action = (key, name) => `<button class="icon-btn ${key === 'delete' ? 'danger' : ''}" title="${name}" aria-label="${name}: ${title(plan)}" data-action="${key}" data-id="${plan.id}">${icon(key)}</button>`
  return (hasRoute(plan) ? action('copy', t('复制行程', 'Duplicate trip')) : '') + action('delete', t('删除行程', 'Delete trip'))
}

function stop(item, pin, city) {
  const p = resolveStop(item, city)
  const meal = item?.type === 'food'
  const description = meal ? t('每人 ¥60 为示例餐费，并非实时报价。', 'Allow ¥60 per person as a sample cost, not a live quote.') : local(p).description
  const duration = item?.time === '09:30' ? t('约 90 分钟', 'About 90 min') : t('约 60 分钟', 'About 60 min')
  return `<div class="stop"><time>${esc(item?.time || '–')}</time><div>
    <h3>${meal ? t('就近午餐', 'Lunch nearby') : local(p).name}</h3>
    <p>${description}</p>${meal ? '' : `<div class="meta">${duration}${pin === p.id ? t(' · 指定首站', ' · Pinned') : ''}</div>`}</div></div>`
}

function itinerary(plan) {
  const saved = plan.status === 'saved'
  main.innerHTML = pageHead(saved ? t('已保存 · 示例行程', 'Saved · Sample trip') : t('草稿 · 示例行程', 'Draft · Sample trip'), title(plan), metadata(plan)) +
    `<div class="split"><div class="timeline">${plan.days.map(day => `
      <section class="panel day"><div class="day-heading"><h2>${t('第 ' + Number(day.day) + ' 天', 'Day ' + Number(day.day))}</h2><span>${esc(day.date)}</span></div>
      ${day.items.map(item => stop(item, plan.pinnedPoiId, day.city)).join('')}</section>`).join('')}</div>
      <aside class="panel summary">${art(firstStop(plan).id)}
        <div class="eyebrow">${t('午餐预算参考', 'Lunch estimate')}</div>
        <h2>¥${Number(plan.totalBudget)}</h2>
        <p>${t('仅含全员午餐，不含门票、交通和住宿。出发前请核对开放时间及交通。', 'Lunch for everyone only, excluding tickets, transport and lodging. Check access and travel times before setting out.')}</p>
        <div class="actions">
          ${saved ? link('library', t('查看行程库', 'View library')) : `<button class="btn primary" data-id="${plan.id}" data-action="save">${icon('library')}${t('保存到行程库', 'Save trip')}</button>`}
          ${link('edit/' + plan.id, t('调整并重新生成', 'Edit & regenerate'), 'secondary')}
          ${saved ? controls(plan) : ''}
        </div></aside></div>`
}

async function library() {
  const size = 9
  const { records, total } = await api('/plan/list', 'GET', { page: state.page, size })
  if (state.page > 1 && !records.length) { state.page = 1; return library() }
  return pageHead(t('本地保存', 'Saved locally'), t('行程库', 'Trip library'), notice()) +
    (total ? `<div class="place-grid">${records.filter(p => validId(p.id)).map(p => `
      <article class="place-card">${art(firstStop(p).id)}
      <div class="place-body"><div class="meta">${metadata(p)}</div>
      <h2>${title(p)}</h2><p>${t('首站', 'First stop')} · ${local(firstStop(p)).name}</p>
      <div class="actions">${link('plan/' + p.id, t('打开行程', 'Open trip'))}${controls(p)}</div></div></article>`).join('')}</div>
      <div class="more">${state.page > 1 ? `<button class="btn secondary" data-action="prev">${t('上一页', 'Previous')}</button>` : ''}
      ${total > state.page * size ? `<button class="btn secondary" data-action="next">${t('下一页', 'Next')}</button>` : ''}</div>` :
      empty(t('还没有保存行程', 'No saved trips yet'), t('在行程详情中点“保存到行程库”，就能在这里再次打开。', 'Choose “Save trip” on an itinerary to find it here again.'), createLink()))
}

function settings() {
  main.innerHTML = pageHead(t('偏好与数据', 'Preferences & data'), t('设置', 'Settings'), notice()) +
    `<div class="split"><div class="timeline"><section class="panel">
      <h2>${t('界面语言', 'Language')}</h2><p>${t('切换语言不会更改行程。', 'Changing the language keeps your trips intact.')}</p>
      <div class="options">${choices({ zh: '简体中文', en: 'English' }, lang, 'lang')}</div></section>
    <section class="panel"><h2>${t('外观', 'Appearance')}</h2>
      <p>${t('暗夜主题会同时切换首页城市封面的夜景照片。', 'Dark theme also switches the city covers to their night photographs.')}</p>
      <div class="options theme-options" role="group" aria-label="${t('界面主题', 'Color theme')}">
      ${choices({ light: t('明亮', 'Light'), dark: t('暗夜', 'Dark') }, appearance.theme, 'theme')}</div></section>
    <section class="panel"><h2>${t('关于试用版', 'About this trial')}</h2>
      <p>${t('无需登录。路线、费用和时间都是示例，不提供实时信息或预订。清除网站数据会删除本地行程。', 'No sign-in. Routes, costs and times are examples. No live information or bookings. Clearing site data deletes local trips.')}</p></section></div>
    <section class="panel"><h2>${t('行程备份', 'Trip backup')}</h2>
      <p>${t('将已保存的行程导出为未加密的 JSON 文件，包含日期与地点，请妥善保管。', 'Download saved trips as an unencrypted JSON file. Keep it safe: it contains your dates and destinations.')}</p>
      <p>${t('恢复备份不会覆盖本地行程。仅支持途划备份文件，最大 2 MiB。', 'Restore without overwriting existing trips. TravelChart backups only, up to 2 MiB.')}</p>
      <div class="actions"><button class="btn primary" data-action="export">${t('导出备份', 'Export backup')}</button>
      <button class="btn secondary" data-action="import">${t('恢复备份', 'Restore backup')}</button>
      <input type="file" hidden id="backup" accept=".json,application/json"></div></section></div>`
}

function confirmAction(title, detail, action) {
  dialog.innerHTML = `<h2 id="confirm-title">${title}</h2><p id="confirm-detail">${detail}</p><form method="dialog" class="actions">
    <button class="btn secondary" autofocus value="cancel">${t('取消', 'Cancel')}</button><button class="btn primary" value="ok">${action}</button></form>`
  dialog.returnValue = ''
  dialog.showModal()
  return new Promise(resolve => { dialog.onclose = () => resolve(dialog.returnValue === 'ok') })
}

const trialKey = 'travelchart_h5_demo_v1'
const readTrips = () => storageAdapter.getStorageSync(trialKey)
async function exportBackup() {
  const { exportTrips } = await import('./journey-backup.mjs')
  const plans = readTrips()
  if (!plans.some(p => p.status === 'saved')) return toast(t('请先保存一条行程。', 'Save a trip first.'))
  const file = new Blob([exportTrips(plans)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = 'travelchart-trips.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
async function restore(file) {
  const { restoreTrips, BACKUP_MAX_BYTES } = await import('./journey-backup.mjs')
  if (file.size > BACKUP_MAX_BYTES) return toast(t('文件超过 2 MiB。', 'File exceeds 2 MiB.'))
  const text = await file.text()
  const previous = readTrips()
  const { plans, added, skipped, conflicts } = restoreTrips(previous, text)
  if (!added) return toast(t('没有需要添加的新行程。', 'No new trips to add.'))
  const ok = await confirmAction(t('恢复行程？', 'Restore trips?'),
    t(`新增 ${added} 条，其中 ${conflicts} 条另存为副本。跳过 ${skipped} 条重复行程。保留全部本地行程。`,
      `Add ${added} trip(s), including ${conflicts} as separate copies. Skip ${skipped} duplicates. Keep all existing trips.`),
    t('确认恢复', 'Restore'))
  if (!ok) return
  if (JSON.stringify(previous) !== JSON.stringify(readTrips())) return toast(t('本地行程已变更，请重新导入。', 'Local trips changed. Please import again.'))
  storageAdapter.setStorageSync(trialKey, plans)
  toast(t(`已恢复 ${added} 条行程`, `Restored: ${added}`))
  location.hash = 'library'
}

function route() {
  const hash = location.hash.slice(1)
  if (hash.startsWith('/pages/')) {
    const [path, query] = hash.split('?')
    const sub = path.split('/')[2]
    if (sub === 'plan') return ['plan', new URLSearchParams(query).get('planId')]
    return [new Map([['trips', 'library'], ['mine', 'settings'], ['create', 'create']]).get(sub) || 'explore']
  }
  const [page, id] = hash.split('/')
  return ['create', 'library', 'edit', 'plan', 'settings'].includes(page) ? [page, id] : ['explore']
}

let renderId = 0
async function render(keep = false) {
  const request = ++renderId
  const [page, id] = route()
  frame(page)
  try {
    if (page === 'settings') settings()
    else if (page === 'library') {
      const html = await library()
      if (request !== renderId) return
      main.innerHTML = html
    }
    else if (page === 'plan' || page === 'edit') {
      const plan = validId(id) && await api(planURL(id)).catch(error => {
        if (!error.message.startsWith('未在此浏览器')) throw error
      })
      if (request !== renderId) return
      if (!plan) main.innerHTML = empty(t('未找到行程', 'Trip not found'), t('请使用保存行程时的浏览器打开。', 'Open this link in the browser where you saved the trip.'), link('library', t('查看行程库', 'View library')))
      else if (!hasRoute(plan)) main.innerHTML = empty(t('旧版行程', 'Legacy trip'), t('行程数据不完整，原记录已保留。', 'This trip is incomplete. The original record has been kept.'), link('library', t('查看行程库', 'View library')))
      else if (page === 'plan') itinerary(plan)
      else {
        if (!keep || !state.form) state.form = newForm(null, plan)
        planner()
      }
    } else if (page === 'create') {
      if (!keep || !state.form) state.form = newForm(placeById(id))
      planner()
    } else explore()
  } catch {
    if (request !== renderId) return
    main.innerHTML = empty(t('行程不可用', 'Trips unavailable'), storageError(), link('explore', t('返回探索', 'Explore')))
  }
  if (!keep) { window.scrollTo(0, 0); main.focus({ preventScroll: true }) }
}

async function setLang(value) {
  lang = value
  try { localStorage.setItem(langKey, lang) } catch { toast(t('仅本次切换语言。', 'Language changed for this session only.')) }
  const url = new URL(location.href)
  if (url.searchParams.has('lang')) {
    url.searchParams.delete('lang')
    history.replaceState(null, '', url)
  }
  await render(true)
}

async function perform(button) {
  const { action, id } = button.dataset
  if (action === 'all') {
    state.expanded = true
    results()
    $('.place-grid .place-entry')?.focus()
  } else if (action === 'reset') {
    Object.assign(state, { query: '', city: '', expanded: true })
    explore()
    $('#search').focus()
  } else if (action === 'toggle-theme') appearance.set(appearance.theme === 'dark' ? 'light' : 'dark')
  else if (action === 'browse') $('#discovery-title').focus()
  else if (action === 'export') await exportBackup()
  else if (action === 'import') $('#backup').click()
  else if (action === 'prev' || action === 'next') {
    state.page += action === 'next' ? 1 : -1
    await render()
  } else if (validId(id)) {
    const url = planURL(id)
    if (action === 'save') {
      await api(url, 'PUT')
      await render(true)
      toast(t('已保存到行程库', 'Trip saved'))
    } else if (action === 'copy') {
      const copy = await api(url + '/clone', 'POST')
      location.hash = 'plan/' + copy.id
      toast(t('已保存副本', 'Copy saved'))
    } else if (action === 'delete') {
      const plan = await api(url)
      if (!await confirmAction(t('删除行程？', 'Delete trip?'), t(`删除“${title(plan)}”后无法撤销。`, `Deleting “${title(plan)}” cannot be undone.`), t('删除', 'Delete'))) return
      await api(url, 'DELETE')
      if (route()[0] === 'library') await render()
      else location.hash = 'library'
      toast(t('行程已删除', 'Trip deleted'))
    }
  }
}
function showError(error) {
  toast(error.messageEn ? t(error.message, error.messageEn) : storageError())
}

document.addEventListener('click', event => {
  const target = event.target.closest('button,a')
  if (!target) return
  if (target.matches('.skip-link')) { event.preventDefault(); main.focus(); return }
  if (target.matches('a')) {
    if (target.hash === '#library') state.page = 1
    return
  }
  const d = target.dataset
  if (d.lang) {
    const header = target.matches('.lang-switch')
    setLang(d.lang).then(() => $(header ? '.lang-switch' : '[data-lang][aria-pressed=true]')?.focus({ preventScroll: true }))
  } else if (d.theme) {
    appearance.set(d.theme)
  } else if (d.cover) {
    activeCover = coverCity(d.cover)
    try { localStorage.setItem(coverKey, activeCover) } catch {}
    paintCover()
  } else if ('filter' in d) {
    state.city = d.filter
    state.expanded = true
    document.querySelectorAll('.chip').forEach(el => el.setAttribute('aria-pressed', String(el === target)))
    results()
  } else if (d.city || d.days || d.pace) {
    const key = Object.keys(d)[0]
    if (d.city && state.form.city !== d.city) state.form.pin = ''
    state.form[key] = d.days ? Number(d.days) : d[key]
    planner()
    $(`[data-${key}][aria-pressed=true]`).focus({ preventScroll: true })
  } else if (d.action) perform(target).catch(showError)
})

main.addEventListener('input', ({ target }) => {
  if (target.id === 'search') {
    state.query = target.value
    results()
  } else if (['pin', 'count', 'start'].includes(target.id)) {
    state.form[target.id] = target.value
    if (target.validity.valid) summary()
  }
})
main.addEventListener('change', ({ target }) => {
  if (target.id !== 'backup' || !target.files.length) return
  const file = target.files[0]
  target.value = ''
  restore(file).catch(showError)
})
main.addEventListener('submit', async event => {
  event.preventDefault()
  const f = state.form
  try {
    const plan = await api(f.edit ? planURL(f.edit) + '/regenerate' : '/plan/generate', 'POST', {
      destinations: [f.city], dateRange: [f.start], dayCount: Number(f.days), pace: f.pace,
      travelers: { adults: Number(f.count) }, pinnedPoiId: f.pin
    })
    location.hash = 'plan/' + plan.id
    if (f.edit) toast(t('已重新生成行程', 'Itinerary updated'))
  } catch (error) { showError(error) }
})
window.addEventListener('hashchange', () => { dialog.close(); render() })
window.addEventListener('storage', e => {
  if ((!e.key || e.key === trialKey) && ['plan', 'library'].includes(route()[0])) render(true)
})
render()
