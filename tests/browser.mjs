/** One browser for every check: the newest Chromium that is installed, with the graphics card of this computer. */
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'

function installed() {
  const cache = join(homedir(), 'Library/Caches/ms-playwright')
  if (!existsSync(cache)) return undefined
  const versions = readdirSync(cache).filter(d => /^chromium-\d+$/.test(d)).sort().reverse()
  for (const version of versions)
    for (const build of ['chrome-mac-arm64', 'chrome-mac', 'chrome-mac-x64']) {
      const dir = join(cache, version, build)
      const app = existsSync(dir) && readdirSync(dir).find(a => a.endsWith('.app'))
      if (app) return join(dir, app, 'Contents/MacOS', app.slice(0, -4))
    }
  return undefined
}

export const browser = () =>
  chromium.launch({
    executablePath: process.env.CHROME || installed(),
    args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'],
  })

export async function open(b, file, { width = 390, height = 844, lang = 'en', calm = false } = {}) {
  const context = await b.newContext({
    viewport: { width, height },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
    reducedMotion: calm ? 'reduce' : 'no-preference',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  page.errors = []
  page.on('pageerror', e => page.errors.push(String(e)))
  page.on('console', m => m.type() === 'error' && page.errors.push(m.text()))
  await page.goto(`file://${file}?lang=${lang}`)
  if (!calm)
    await page
      .waitForSelector('body[data-dust=on]', { timeout: 25000 })
      .catch(() => page.errors.push('the particles did not start'))
  return page
}
