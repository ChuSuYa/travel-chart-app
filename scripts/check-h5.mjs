import { spawnSync } from 'node:child_process'

for (const args of [['test'], ['run', 'build:h5'], ['run', 'build:demo']]) {
  const result = spawnSync(process.execPath, [process.env.npm_execpath, ...args], {
    // UniApp skips its external compiler update check in CI mode.
    env: { ...process.env, CI: 'true' },
    stdio: 'inherit'
  })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}
