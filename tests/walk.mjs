/** Pictures of the application at work, and of a grain in flight: node tests/walk.mjs <file.html> <folder of pictures> */
import { basename, resolve } from 'node:path'
import { browser, open } from './browser.mjs'

const file = resolve(process.argv[2])
const out = resolve(process.argv[3] ?? 'shots')
const id = basename(file, '.html')
const b = await browser()
const page = await open(b, file, { lang: 'ru' })
const shot = name => page.screenshot({ path: `${out}/${id}-${name}.png` })
await page.waitForTimeout(2000)
if (await page.$('[data-roll]')) {
  await page.click('.tabs button:nth-child(2)')
  // Two sixes and small steps: a game that has gone some way.
  await page.evaluate(() => {
    const q = [6, 4, 3, 5, 2]
    const real = crypto.getRandomValues.bind(crypto)
    crypto.getRandomValues = a => (q.length ? ((a[0] = q.shift() - 1), a) : real(a))
  })
  for (let i = 0; i < 5; i++) {
    await page.click('[data-roll]')
    await page.waitForTimeout(1300)
  }
  await shot('game')
  await page.evaluate(() => scrollTo(0, 1e6))
  await page.waitForTimeout(400)
  await shot('board')
} else {
  await page.click('.tabs button:nth-child(2)')
  await page.waitForTimeout(350)
  await shot('flight')
  await page.waitForTimeout(1500)
  await page.click('[data-pick]')
  await page.waitForTimeout(1800)
  await shot('chosen')
  await page.click('form [type=submit]')
  await page.waitForTimeout(1500)
  await shot('stopped')
}
console.log(id, 'errors:', page.errors)
await b.close()
