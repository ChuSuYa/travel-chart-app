import { cp, lstat, mkdir, mkdtemp, rename, rm, readFile, writeFile, readdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { landmarks } from '../redesign/landmarks.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = join(root, 'redesign')
const distRoot = join(root, 'dist')
const destination = join(distRoot, 'atlas')
await mkdir(distRoot, { recursive: true })
const staged = await mkdtemp(join(distRoot, '.atlas-'))
let completed = false
try {
  // The new entry stays isolated from UniApp's production and legacy H5 builds.
  for (const path of ['index.html', 'app.js', 'appearance.js', 'atlas.js', 'landmarks.mjs', 'styles.css', 'journey-backup.mjs', 'assets']) {
    const from = join(source, path)
    const info = await lstat(from)
    if (info.isSymbolicLink()) throw new Error('Unsupported atlas source link: ' + path)
    await cp(from, join(staged, path), { recursive: true, filter: async entry => !(await lstat(entry)).isSymbolicLink() })
  }
  const photoDir = join(staged, 'assets', 'photos')
  const credits = JSON.parse(await readFile(join(photoDir, 'credits.json'), 'utf8'))
  const expectedIds = Array.from({ length: 3 }, (_, city) =>
    Array.from({ length: 6 }, (_, index) => ['qingdao', 'hangzhou', 'chengdu'][city] + '-' + (index + 1))).flat()
  const ids = Object.keys(credits).sort()
  if (ids.join(',') !== expectedIds.sort().join(',')) throw new Error('Photo credits must cover all 18 places')
  const files = (await readdir(photoDir)).filter(name => name.endsWith('.webp')).sort()
  if (files.join(',') !== ids.map(id => id + '.webp').join(',')) throw new Error('Photo files and credits must match')
  const coverDir = join(staged, 'assets', 'landmarks')
  const coverCredits = JSON.parse(await readFile(join(coverDir, 'credits.json'), 'utf8'))
  const coverIds = Object.keys(landmarks).flatMap(city => [city + '-light', city + '-dark']).sort()
  const coverFiles = (await readdir(coverDir)).filter(name => name.endsWith('.webp')).sort()
  if (Object.keys(coverCredits).sort().join(',') !== coverIds.join(',') ||
      coverFiles.join(',') !== coverIds.map(id => id + '.webp').join(',')) {
    throw new Error('Every city cover needs both day and night images and credits')
  }
  await writeFile(join(staged, 'photo-credits.html'), buildCredits(credits, coverCredits))
  await cp(resolve(root, 'src/utils/demo-api.js'), join(staged, 'demo-api.js'))
  await rm(destination, { recursive: true, force: true })
  await rename(staged, destination)
  completed = true
  console.log('TravelChart Atlas is ready in dist/atlas.')
} finally {
  if (!completed) await rm(staged, { recursive: true, force: true })
}

function buildCredits(credits, coverCredits) {
  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char])
  const url = (value, domain) => {
    const parsed = new URL(value)
    if (parsed.protocol !== 'https:' || (domain && parsed.hostname !== domain)) {
      throw new Error('Invalid photo credit URL: ' + value)
    }
    return escape(parsed.href)
  }
  const rows = entries => Object.values(entries).map(({ zh, en, title, author, authorUrl, source, license, licenseUrl }) => {
    if (![zh, en, title, author, source, license, licenseUrl].every(Boolean)) throw new Error('Missing photo credit field: ' + en)
    return `<li><strong class="credit-title">${escape(zh)} · <span lang="en">${escape(en)}</span></strong>
    <a href="${url(source, 'commons.wikimedia.org')}">${escape(title)}</a>
    · ${authorUrl ? `<a href="${url(authorUrl)}">${escape(author)}</a>` : escape(author)}
    · <a href="${url(licenseUrl, 'creativecommons.org')}">${escape(license)}</a></li>`
  }).join('\n')
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#102e39">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; object-src 'none'; base-uri 'none'">
  <title>照片来源 · Photo credits · TravelChart</title>
  <script src="./appearance.js"></script>
  <link rel="stylesheet" href="./styles.css">
</head>
<body>
  <main class="shell photo-credits">
    <a href="./#explore">返回探索首页 <span lang="en">/ Back to Explore</span></a>
    <section class="panel">
      <h1>照片来源 <small lang="en">Photo credits</small></h1>
      <p>景点照片来自 Wikimedia Commons，已裁切、缩放并转换为 WebP。各照片沿用原图所列的许可，不属于项目的 MIT 代码许可。</p>
      <p lang="en">Photographs from Wikimedia Commons were cropped, resized and converted to WebP. They retain their listed licenses and are not covered by the project's MIT code license.</p>
      <h2>城市封面 <span lang="en">/ City covers</span></h2>
      <ul>${rows(coverCredits)}</ul>
      <h2>景点卡片 <span lang="en">/ Place cards</span></h2>
      <ul>${rows(credits)}</ul>
    </section>
  </main>
</body>
</html>\n`
}
