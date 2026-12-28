/** Pictures of every screen of an application: node tests/look.mjs <file.html> [lang] */
import { mkdirSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { browser, open } from './browser.mjs'

const file = resolve(process.argv[2])
const lang = process.argv[3] ?? 'ru'
const id = basename(file, '.html')
mkdirSync('shots', { recursive: true })
const b = await browser()
const page = await open(b, file, { lang })
const shot = n => page.screenshot({ path: `shots/${id}-${n}.png` })
await page.waitForTimeout(2500)
await shot(1)
await page.evaluate(() => scrollTo(0, innerHeight * 0.85))
await page.waitForTimeout(1200)
await shot(2)
let n = 3
for (const tab of (await page.$$('.tabs button')).slice(1)) {
  await tab.click()
  await page.waitForTimeout(1800)
  await shot(n++)
}
console.log(id, 'errors:', page.errors)
await b.close()
