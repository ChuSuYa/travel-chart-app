import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const root = fileURLToPath(new URL('../', import.meta.url))
const staging = mkdtempSync(join(root, '.trial-src-'))
try {
  // UniApp resolves its entry relative to the project root: preserve a real src/ path.
  for (const path of ['src', 'public', 'static', 'package.json', 'vite.config.js', 'index.html', '.env.demo']) {
    if (existsSync(join(root, path))) cpSync(join(root, path), join(staging, path), { recursive: true })
  }
  symlinkSync(join(root, 'node_modules'), join(staging, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir')
  const manifestPath = join(staging, 'src', 'manifest.json')
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  manifest.h5.router.mode = 'hash'
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n')
  const cli = resolve(root, 'node_modules/@dcloudio/vite-plugin-uni/bin/uni.js')
  const result = spawnSync(process.execPath, [cli, 'build', '--platform', 'h5', '--mode', 'demo'], {
    cwd: staging,
    env: { ...process.env, UNI_INPUT_DIR: join(staging, 'src'), UNI_OUTPUT_DIR: join(root, 'dist', 'build', 'h5') },
    stdio: 'inherit'
  })
  if (result.error) throw result.error
  process.exitCode = result.status ?? 1
} finally {
  rmSync(staging, { recursive: true, force: true })
}
