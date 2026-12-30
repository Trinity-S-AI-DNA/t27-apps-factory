/**
 * ACCEPTANCE OF ONE BUILT APPLICATION, from its declaration: node tests/accept.mjs <folder> <id>
 * It presses what a person presses, in a real browser, and reads what stands on the screen. Every expectation comes
 * from the client's spec or from specs/factory.t27. Exit code 1 when anything is red or could not be measured.
 */
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { load, ROOT } from '../factory/spec.mjs'
import { browser, open } from './browser.mjs'
import { scanBuild } from './brand-scan.mjs'

const [dir, id] = [resolve(process.argv[2] ?? 'examples'), process.argv[3] ?? 'teahouse']
const file = join(ROOT, 'dist', `${id}.html`)
const [c, law] = [await load(id), await load('factory')]
const ru = JSON.parse(readFileSync(join(dir, 'words', `${id}.ru.json`), 'utf8'))
let red = 0, usedSoftwareGpu = false, gpuLabel = 'not measured'
const say = (ok, what, more = '') => { if (!ok) red++; console.log(`${ok ? 'ok  ' : 'RED '} ${what}${more !== '' ? `: ${more}` : ''}`) }
const formId = c.SCREEN_IDS[c.SCREEN_KINDS.indexOf('form')], boardId = c.SCREEN_IDS[c.SCREEN_KINDS.indexOf('board')]
// The brand-leak gate rides on acceptance: this build must carry no other client's brand and no nvapi- key.
{ const leaks = existsSync(file) ? scanBuild(readFileSync(file, 'utf8'), id) : []
  say(!leaks.length, `${id}: the build carries no foreign brand and no nvapi- key`, leaks.join('; ')) }
const go = (p, to) => p.click(`.tabs [data-go="${to}"]`)

/** What a finger and an eye would trip over on the screen that is open. */
// The width is the phone's own: `innerWidth` grows together with a page that is too wide.
const trip = (p, touch) => p.evaluate(([touch, wide]) => {
  const seen = e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed'
  const small = [...document.querySelectorAll('button, input, textarea')].filter(seen).map(e => [e, e.getBoundingClientRect()])
    .filter(([, r]) => r.height < touch - 0.5 || r.width < touch - 0.5).map(([e, r]) => `${e.textContent.trim() || e.name} ${Math.round(r.width)}x${Math.round(r.height)}`)
  const cut = [...document.querySelectorAll('main *, .bar *, .tabs *')].filter(e => seen(e) && !['H1', 'H2'].includes(e.tagName) && e.children.length === 0 && e.textContent.trim() && !e.closest('svg'))
    .filter(e => { const r = e.getBoundingClientRect(); return r.right > wide + 0.5 || r.left < -0.5 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' }).map(e => e.textContent.trim().slice(0, 30))
  return { side: document.documentElement.scrollWidth - wide, small, cut }
}, [touch, p.viewportSize().width])
/** The picture of the particles alone, as a coarse grid of light: the text of the page must not pass for grains. */
const light = async p => {
  const png = (await p.screenshot({ scale: 'css', style: 'main, .bar, .tabs { opacity: 0 !important }' })).toString('base64')
  return p.evaluate(async src => {
    const i = new Image(); i.src = `data:image/png;base64,${src}`; await i.decode()
    const k = document.createElement('canvas'); k.width = 39; k.height = 84
    const x = k.getContext('2d'); x.drawImage(i, 0, 0, 39, 84)
    return [...x.getImageData(0, 0, 39, 84).data].filter((_, n) => n % 4 === 0)
  }, png)
}
const apart = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length

const b = await browser()
try {
  // ---- Every width, both languages, every screen. Without particles: the layout does not depend on them.
  await Promise.all(law.PHONE_WIDTHS.map(async width => {
    for (const lang of law.LANGS) {
      const p = await open(b, file, { width, lang, calm: true }), found = []
      let text = ''
      for (const s of c.SCREEN_IDS) {
        // Not a finger here: on a page that is too wide the finger misses, and the reason would stay unsaid.
        await p.$eval(`.tabs [data-go="${s}"]`, e => e.click())
        const t = await trip(p, law.TOUCH_MIN)
        // The objects screen: click "All" so lost-words check passes fully.
        if (c.SCREEN_KINDS[c.SCREEN_IDS.indexOf(s)] === "objects") try { await p.$eval("[data-filter='all']", e => e.click()); } catch (e) {}
        if (t.side > 0 || t.small.length || t.cut.length) found.push(`${s} ${JSON.stringify(t)}`)
        text += await p.evaluate(() => document.querySelector('main').innerText + '\n')
      }
      say(!found.length, `${width} ${lang}: nothing is cut, small or wider than the phone`, found.join(' '))
      const said = c.NEVER.filter(n => text.toLowerCase().includes(n.toLowerCase()))
      say(!said.length, `${width} ${lang}: no forbidden word on the screen`, said.join(', '))
      if (width !== 390) { await p.context().close(); continue }
      const all = [...c.SLIDE_WORDS, ...c.SLIDE_LINES, ...c.SCREEN_WORDS.slice(1)].map(w => (lang === 'ru' ? ru[w] ?? w : w))
      const lost = all.filter(w => !text.includes(w))
      say(!lost.length, `${lang}: with "less motion" every word is plain text`, lost.join(', '))
      const nameless = await p.evaluate(() => [...document.querySelectorAll('button, input, textarea')].filter(e => !e.textContent.trim() && !e.getAttribute('aria-labelledby') && !e.getAttribute('aria-label')).length)
      const lang1 = await p.evaluate(() => document.documentElement.lang)
      say(!nameless && lang1 === lang, `${lang}: every control has a name for a screen reader`, nameless || '')
      say(!p.errors.length, `${lang}: no errors`, p.errors.join('; '))
      await p.context().close()
    }
  }))

  // ---- The group counts: Tours tab 10, Events tab 3, Quests tab 3.
  {
    const p2 = await open(b, file)
    await go(p2, c.SCREEN_IDS[1])
    const visible = () => p2.evaluate(() => [...document.querySelectorAll(".objects li")].filter(e => e.style.display !== "none").length)
    await p2.$eval("[data-filter=\"tours\"]", e => e.click()); await p2.waitForTimeout(80)
    say((await visible()) === 10, "Tours tab shows exactly 10 tours", `${await visible()}`)
    await p2.$eval("[data-filter=\"events\"]", e => e.click()); await p2.waitForTimeout(80)
    say((await visible()) === 3, "Events tab shows exactly 3 events", `${await visible()}`)
    await p2.$eval("[data-filter=\"quests\"]", e => e.click()); await p2.waitForTimeout(80)
    say((await visible()) === 3, "Quests tab shows exactly 3 quests", `${await visible()}`)
    await p2.context().close()
  }

  // ---- The particles.
  const p = await open(b, file)
  await p.waitForTimeout(2200)
  const before = await light(p), shining = before.filter(v => v > 90).length
  say(shining > 60, 'the particles draw the first slide', `${shining} bright cells of ${before.length}`)
  await go(p, c.SCREEN_IDS[1])
  await p.waitForTimeout(law.FLY_MS + 900)
  const after = await light(p)
  say(apart(before, after) > 6, 'the grains fly into the next screen', `difference ${apart(before, after).toFixed(1)}`)
  await go(p, c.SCREEN_IDS[0])
  await p.waitForTimeout(law.FLY_MS + 900)
  const again = await light(p)
  say(apart(before, again) < apart(before, after) / 3, 'and come back to the same picture', `difference ${apart(before, again).toFixed(1)}`)
  // A weak phone: measure real WebGL renderer and choose the honest FPS floor from specs/factory.t27.
  const gpu = await p.evaluate(() => {
    const gl = document.querySelector('canvas.t27-dust-board')?.getContext('webgl2') || document.createElement('canvas').getContext('webgl2')
    const ext = gl?.getExtension('WEBGL_debug_renderer_info')
    const name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : (gl?.getParameter(gl.RENDERER) || 'unknown')
    return { name, software: /SwiftShader|llvmpipe|Software|Subzero/i.test(name) }
  })
  usedSoftwareGpu = gpu.software
  gpuLabel = gpu.name
  const floor = law.fpsFloor(gpu.software)
  const slow = await p.context().newCDPSession(p)
  await slow.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  const fps = await p.evaluate(() => new Promise(done => {
    const way = document.documentElement.scrollHeight - innerHeight, start = performance.now(), at = []
    const step = t => { at.push(t); scrollTo(0, way * Math.min(1, (t - start) / 3000)); t - start < 3000 ? requestAnimationFrame(step) : done({ fps: Math.round((at.length - 1) * 1000 / (at.at(-1) - at[0])), worst: Math.round(Math.max(...at.slice(1).map((v, i) => v - at[i]))), gov: document.body.dataset.governor ?? '0' }) }
    requestAnimationFrame(step)
  }))
  await slow.send('Emulation.setCPUThrottlingRate', { rate: 1 })
  say(fps.fps >= floor, `the story moves at ${floor} frames or more (${gpu.software ? 'software WebGL' : 'hardware GPU'}: ${gpu.name})`, `${fps.fps} frames a second, worst gap ${fps.worst} ms, governor tier ${fps.gov}`)
  say(!p.errors.length, 'no errors with particles', p.errors.join('; '))
  await p.context().close()

  if (formId) await form()
  if (boardId) await board()
} catch (e) { say(false, 'the check itself could not finish', e.stack) } finally { await b.close() }
const verdict = red ? `${red} RED` : usedSoftwareGpu ? 'software: weak accept' : 'accepted'
console.log(`\n${id}: ${verdict} (GPU: ${gpuLabel})`)
process.exitCode = red ? 1 : 0

async function form() {
  const p = await open(b, file, { calm: true })
  const wrong = () => p.evaluate(() => [...document.querySelectorAll('.field:not([hidden])')].filter(f => !f.querySelector('.wrong').hidden).map(f => f.dataset.id))
  const shown = i => p.isVisible(`.field[data-id="${i}"]`)
  const submit = () => p.click('form [type=submit]')
  await go(p, formId); await submit()
  const must = c.FIELD_IDS.filter((_, i) => c.FIELD_NEEDED[i] && !c.FIELD_IF[i])
  say(String(await wrong()) === String(must), 'an empty request is stopped, and every missing answer is named', String(await wrong()))
  say(await p.isHidden('.done'), 'and nothing pretends to be sent')

  // Every object opens the form with itself chosen; a question appears only under its condition.
  const list = c.SCREEN_IDS[c.SCREEN_KINDS.indexOf('objects')], bad = []
  for (const o of c.OBJ_IDS ?? []) {
    await go(p, list); await p.click(`[data-pick="${o}"]`)
    if (!(await p.isVisible('form')) || (await p.getAttribute(`[data-field="${c.OBJ_FIELD}"][data-value="${o}"]`, 'aria-pressed')) !== 'true') bad.push(o)
    for (const [i, rule] of c.FIELD_IF.entries()) if (rule.startsWith(`${c.OBJ_FIELD}=`)) {
      const want = rule.split('=')[1].split('|').includes(o)
      if ((await shown(c.FIELD_IDS[i])) !== want) bad.push(`${o}/${c.FIELD_IDS[i]}`)
    }
  }
  say(!bad.length, 'every object opens the form with itself chosen, conditional questions follow', bad.join(', '))

  // Fill everything under the condition, then walk away from the condition: the hidden answer must not travel.
  const day = n => { const d = new Date(Date.now() + n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
  const rule = c.FIELD_IF.find(Boolean), under = rule ? rule.split('=')[1].split('|')[0] : c.OBJ_IDS[0], other = c.OBJ_IDS.find(o => o !== under)
  const pick = async (f, v) => { if ((await p.getAttribute(`[data-field="${f}"][data-value="${v}"]`, 'aria-pressed')) !== 'true') await p.click(`[data-field="${f}"][data-value="${v}"]`) }
  await pick(c.OBJ_FIELD, under)
  for (const [i, f] of c.FIELD_IDS.entries()) {
    if (c.FIELD_KINDS[i] === 'choice') await pick(f, c.FIELD_PICKS[i].split('|')[0])
    if (c.FIELD_KINDS[i] === 'text') await p.fill(`#f-${f}`, 'Hello <b>there</b>')
    if (c.FIELD_KINDS[i] === 'date') await p.fill(`#f-${f}`, day(-2))
    if (c.FIELD_KINDS[i] === 'contact') await p.fill(`#f-${f}`, '12')
  }
  await submit()
  const invalid = c.FIELD_IDS.filter((_, i) => ['date', 'contact'].includes(c.FIELD_KINDS[i]))
  say(String(await wrong()) === String(invalid), 'a day in the past and a broken contact are stopped', String(await wrong()))
  for (const [i, f] of c.FIELD_IDS.entries()) {
    if (c.FIELD_KINDS[i] === 'date') await p.fill(`#f-${f}`, day(30))
    if (c.FIELD_KINDS[i] === 'contact') await p.fill(`#f-${f}`, '@test_person')
  }
  await submit()
  const text = await p.innerText('.done')
  say(/nobody has received it/i.test(text) && !/^Sent$/m.test(text), 'without a receiver the application says that nobody received it')
  say(!(await p.$('.done b')), 'what a person writes is shown as text, never as markup')

  await p.click('[data-edit]')
  if (rule && other) await pick(c.OBJ_FIELD, other)
  await p.evaluate(() => { window.got = []; window.T27_RECEIVER = async r => { got.push(r); return got.length > 1 } })
  await submit(); await p.waitForSelector('.done:not([hidden])')
  say(/not delivered/i.test(await p.innerText('.done')), 'a receiver that refuses is not called "sent"')
  await p.click('[data-edit]'); await submit(); await p.waitForSelector('.done:not([hidden])')
  const [last] = await p.evaluate(() => got.slice(-1))
  say(/^Sent$/m.test(await p.innerText('.done')), 'a receiver that answers yes is')
  const hidden = c.FIELD_IDS.filter((_, i) => c.FIELD_IF[i])
  say(last.app === id && !hidden.some(h => h in last), 'a hidden answer does not travel', Object.keys(last).join(', '))
  say(!p.errors.length, 'no errors in the form', p.errors.join('; '))
  await p.context().close()
}

async function board() {
  const p = await open(b, file, { calm: true })
  await go(p, boardId)
  const cells = await p.$$eval('[data-square]', l => l.map(e => +e.dataset.square))
  say(cells.length === c.PLANS && new Set(cells).size === c.PLANS, 'every square is on the board once', cells.length)
  // The die of the test: bytes from a list, so the whole game is known beforehand.
  const throws = [5, 6, 4, 1, 6, 6, 6, 3, 2, 6, 5, 4, 3, 6, 6, 1, 2, 5, 4, 4, 3, 1, 6, 2, 5, 5, 1, 3, 6, 4]
  await p.evaluate(t => { const q = [...t]; crypto.getRandomValues = a => { a[0] = q.shift() - 1; return a } }, throws)
  let [plan, waiting, sixes, began] = [c.GOAL, true, 0, 0], off = []
  for (const [n, r] of throws.entries()) {
    const was = [plan, waiting, sixes, began, r]
    ;[plan, waiting, sixes, began] = [c.landsOn(...was), c.waitsAfter(...was), c.sixesAfter(waiting, sixes, r), c.beganAfter(...was)]
    await p.click('[data-roll]')
    const here = await p.evaluate(() => +document.querySelector('.is-here')?.dataset.square)
    if (here !== plan) off.push(`throw ${n + 1}: ${here}, the spec says ${plan}`)
    if (waiting && n > 1) break
  }
  say(!off.length, `the piece stands where the spec puts it, ${throws.length} throws`, off.join('; '))
  say(!p.errors.length, 'no errors on the board', p.errors.join('; '))
  await p.context().close()
}
