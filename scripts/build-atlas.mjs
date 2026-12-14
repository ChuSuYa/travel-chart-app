import { cp, lstat, mkdir, mkdtemp, rename, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = join(root, 'redesign')
const distRoot = join(root, 'dist')
const destination = join(distRoot, 'atlas')
await mkdir(distRoot, { recursive: true })
const staged = await mkdtemp(join(distRoot, '.atlas-'))
let completed = false
try {
  // The new entry stays isolated from UniApp's production and legacy H5 builds.
  for (const path of ['index.html', 'app.js', 'atlas.js', 'styles.css', 'journey-backup.mjs', 'assets']) {
    const from = join(source, path)
    const info = await lstat(from)
    if (info.isSymbolicLink()) throw new Error('Unsupported atlas source link: ' + path)
    await cp(from, join(staged, path), { recursive: true, filter: async entry => !(await lstat(entry)).isSymbolicLink() })
  }
  await cp(resolve(root, 'src/utils/demo-api.js'), join(staged, 'demo-api.js'))
  await rm(destination, { recursive: true, force: true })
  await rename(staged, destination)
  completed = true
  console.log('TravelChart Atlas is ready in dist/atlas.')
} finally {
  if (!completed) await rm(staged, { recursive: true, force: true })
}
