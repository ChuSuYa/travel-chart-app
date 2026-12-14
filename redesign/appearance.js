// Runs before CSS on the app and credits page to avoid a light flash.
(() => {
  const key = 'travelchart_atlas_theme'
  const preference = window.matchMedia('(prefers-color-scheme: dark)')
  const subscribers = new Set()
  const valid = value => value === 'light' || value === 'dark'
  let saved
  try { saved = localStorage.getItem(key) } catch {}
  let theme
  function apply(next) {
    if (theme === next) return
    theme = next
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#10171d' : '#f6f6ef')
    for (const update of subscribers) update(theme)
  }
  const systemTheme = () => preference.matches ? 'dark' : 'light'
  apply(valid(saved) ? saved : systemTheme())
  preference.addEventListener?.('change', () => { if (!valid(saved)) apply(systemTheme()) })
  window.atlasAppearance = Object.freeze({
    get theme() { return theme },
    set(next) {
      if (!valid(next)) return
      saved = next
      try { localStorage.setItem(key, next) } catch {}
      apply(next)
    },
    subscribe(update) { subscribers.add(update) }
  })
})()
