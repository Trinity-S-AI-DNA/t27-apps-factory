import * as c from 't27:client'
import * as law from 't27:law'
import { esc, OWN, page } from './page.js'
import { deck, scenes } from './scenes.js'

/** THE RUNNING APPLICATION: it shows, listens and asks the spec. Every "may I" is a function of a .t27 file. */
const facts = window.T27_APP
const slides = deck(c)
const $ = (q, from = document) => from.querySelector(q)
const all = (q, from = document) => [...from.querySelectorAll(q)]
const app = window.Telegram?.WebApp
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const asked = new URLSearchParams(location.search).get('lang')
let lang = /^(ru|uk|be|kk)/.test(asked ?? app?.initDataUnsafe?.user?.language_code ?? navigator.language) ? 'ru' : 'en'
let now = c.SCREEN_IDS[0], dust = null, at = 0, flight = 0, answers = {}, tried = false
let game = { plan: c.GOAL, waiting: true, sixes: 0, began: 0, throws: 0, roll: 0, told: '' }
const say = s => (lang === 'ru' ? (facts.ru[s] ?? s) : s)
const first = id => slides.findIndex(s => s.screen === id)

function paint() {
  const old = $('.plate')
  const box = document.createElement('div')
  box.innerHTML = page(c, law, facts, lang)
  // The canvas of the particles lives on; everything around it is written anew.
  if (old) $('.plate', box).replaceWith(old)
  document.body.prepend(...box.children)
  document.documentElement.lang = lang
}
function repaint() {
  all('body > .bar, body > main, body > .tabs').forEach(e => e.remove())
  paint(); show(now, false); fill(); board()
  if (dust) dust.deck(build, at, () => {}).catch(still)
}

// ---- Screens and particles ----------------------------------------------------------------------------
const track = () => $('.track')
function story() {
  const r = track().getBoundingClientRect(), way = r.height - innerHeight, n = c.SLIDE_WORDS.length - 1
  return way > 0 ? Math.min(n, Math.max(0, (-r.top / way) * n)) : 0
}
function rest(x) {
  const base = Math.floor(x), hold = law.STORY_HOLD_PCT / 100
  const t = Math.min(1, Math.max(0, (x - base - hold) / (1 - 2 * hold)))
  return base + t * t * (3 - 2 * t)
}
/**
 * The host holds a hand of drawings: the one a person comes from and those of the screen that opens. So the grains go
 * straight there, and the words of other screens are never written over it on the way.
 */
const group = id => slides.flatMap((s, i) => (s.screen === id ? [i] : []))
let hand = group(now), trip = 0, govTier = 0, govTick = 0
const seat = slide => hand.lastIndexOf(slide)
function move(to) {
  at = to
  if (govTier >= 2) return
  if (govTier === 1 && (++govTick % 2)) return
  dust?.at(to)
}
async function fly(slide) {
  cancelAnimationFrame(flight)
  const mine = ++trip, opens = slides[slide].screen
  if (!hand.slice(-1).some(i => slides[i].screen === opens)) {
    hand = [hand[Math.round(at)], ...group(opens)]
    at = 0
    landing = Infinity
    if (dust) try { await dust.deck(build, 0, () => {}) } catch (e) { still(e) }
    if (mine !== trip) return
  }
  const from = at, to = seat(slide), began = performance.now()
  landing = began + law.FLY_MS
  if (!dust || calm) return move(to)
  const step = time => {
    const t = Math.min(1, Math.max(0, (time - began) / law.FLY_MS))
    move(from + (to - from) * t * t * (3 - 2 * t))
    if (t < 1) flight = requestAnimationFrame(step)
  }
  flight = requestAnimationFrame(step)
}
let landing = 0
const flying = () => performance.now() < landing
function scroll() {
  const plate = $('.plate')
  if (now === c.SCREEN_IDS[0]) {
    plate.style.transform = ''
    const x = story()
    all('.slides article').forEach((a, i) => a.classList.toggle('is-now', i === Math.round(x)))
    if (!flying()) move(seat(0) + rest(x))
  } else plate.style.transform = `translateY(${-scrollY}px)`
}
function show(id, moves = true) {
  now = id
  for (const s of all('.screen')) s.hidden = s.id !== id
  for (const b of all('.tabs [data-go]')) b.dataset.go === id ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')
  if (moves) { scrollTo(0, 0); void fly(first(id)) }
  scroll()
}
const build = () => { const all = scenes(c, law, facts, lang, innerWidth, innerHeight, floor()); return hand.map(i => all[i]) }
function floor() {
  // The readable words of the story stand at the foot of the screen; the drawing ends above them.
  const s = $('.slides'), hidden = $(`#${c.SCREEN_IDS[0]}`).hidden
  if (hidden) $(`#${c.SCREEN_IDS[0]}`).hidden = false
  const y = s.offsetTop - 12
  if (hidden) $(`#${c.SCREEN_IDS[0]}`).hidden = true
  return y
}
function still(e) {
  if (e) console.error('[app] particles', e)
  dust = null
  document.body.classList.add('is-still')
}
async function particles() {
  if (calm || !document.createElement('canvas').getContext('webgl2')) return still()
  document.body.classList.remove('is-still')
  try {
    for (let i = 0; i < 100 && !window.T27Dust; i++) await new Promise(r => setTimeout(r, 20))
    if (!window.T27Dust) return still()
    await window.T27Dust.mount($('.plate'))
    dust = window.T27Dust
    await dust.deck(build, at, scroll)
    document.body.dataset.dust = 'on'
    document.body.dataset.governor = String(govTier)
    startGovernor()
  } catch (e) { still(e) }
}
/** Rolling FPS monitor governed by specs/factory.t27 (governor_next). */
function startGovernor() {
  const frames = []
  let last = performance.now()
  const watch = t => {
    if (!dust) return
    const dt = t - last
    last = t
    if (dt > 0 && dt < 1000) {
      frames.push(dt)
      if (frames.length > law.GOVERNOR_WINDOW) frames.shift()
      if (frames.length === law.GOVERNOR_WINDOW) {
        const avgMs = frames.reduce((s, v) => s + v, 0) / frames.length
        const avgFps = Math.max(1, Math.round(1000 / avgMs))
        const next = law.governorNext(govTier, avgFps)
        document.body.dataset.fps = String(avgFps)
        if (next !== govTier) {
          govTier = next
          document.body.dataset.governor = String(govTier)
          frames.length = 0
          if (govTier >= law.GOVERNOR_TIER_MAX) return document.body.classList.add('is-still')
          document.body.classList.remove('is-still')
        }
      }
    }
    requestAnimationFrame(watch)
  }
  requestAnimationFrame(watch)
}

// ---- The form -----------------------------------------------------------------------------------------
const index = id => c.FIELD_IDS.indexOf(id)
function shown(id) {
  const rule = c.FIELD_IF[index(id)]
  if (!rule) return true
  const [other, can] = rule.split('=')
  return shown(other) && can.split('|').includes(answers[other])
}
function valid(id) {
  const v = (answers[id] ?? '').trim(), k = index(id)
  switch (c.FIELD_KINDS[k]) {
    case 'text': return law.textOk([...v].length, c.FIELD_NEEDED[k])
    case 'contact': return law.contactOk((v.match(/\d/g) ?? []).length, v.startsWith('@') ? (/^@\w+$/.test(v) ? v.length - 1 : 1) : 0) && (v.startsWith('@') || /^[+\d\s()-]+$/.test(v))
    case 'date': {
      const [y, m, d] = v.split('-').map(Number), t = new Date()
      return !!d && law.dateOk(Math.round((Date.UTC(y, m - 1, d) - Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5))
    }
    default: return true
  }
}
const filled = id => !!(answers[id] ?? '').trim()
const blocks = id => law.fieldBlocks(shown(id), c.FIELD_NEEDED[index(id)], filled(id), valid(id))
/** What travels: the shown and answered questions, and nothing else. */
const request = () => Object.fromEntries(c.FIELD_IDS.filter(id => law.fieldTravels(shown(id), filled(id))).map(id => [id, answers[id].trim()]))

function fill() {
  if (!$('form')) return
  for (const f of all('.field')) {
    const { id } = f.dataset, wrong = tried && blocks(id)
    f.hidden = !shown(id)
    for (const b of all('[data-value]', f)) b.setAttribute('aria-pressed', b.dataset.value === answers[id])
    const input = $('input, textarea', f)
    if (input && input.value !== (answers[id] ?? '')) input.value = answers[id] ?? ''
    $('.wrong', f).hidden = !wrong
    if (input) input.setAttribute('aria-invalid', wrong)
  }
}
function answered(id) {
  const k = index(id), v = answers[id]
  if (c.FIELD_KINDS[k] === 'object') return say(c.OBJ_NAMES[c.OBJ_IDS.indexOf(v)])
  if (c.FIELD_KINDS[k] === 'date') return new Date(`${v}T00:00`).toLocaleDateString(lang)
  return c.FIELD_KINDS[k] === 'choice' ? say(v) : v
}
async function send(e) {
  e.preventDefault()
  tried = true; fill()
  const stop = c.FIELD_IDS.filter(blocks)
  if (!law.maySend(stop.length)) {
    const f = $(`.field[data-id="${stop[0]}"]`)
    f.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' })
    return $('input, textarea, button', f).focus({ preventScroll: true })
  }
  const body = request(), to = window.T27_RECEIVER
  let yes = false
  if (to) try { yes = (await to({ app: c.ID, ...body })) === true } catch (err) { console.error('[app] receiver', err) }
  const own = OWN[lang], sent = law.saysSent(!!to, yes), done = $('.done')
  done.innerHTML = `<h2>${sent ? own.sent : own.kept}</h2><dl>${Object.keys(body).map(id => `<dt>${esc(say(c.FIELD_ASKS[index(id)]))}</dt><dd>${esc(answered(id))}</dd>`).join('')}</dl>
${sent ? '' : `<p class="note">${to ? own.refused : own.nobody}</p>`}<button type="button" class="kit-quiet wide" data-edit>${own.edit}</button>`
  done.hidden = false; $('form').hidden = true
  scrollTo(0, 0); done.focus({ preventScroll: true })
}

// ---- The board ----------------------------------------------------------------------------------------
function board() {
  if (!$('.board')) return
  for (const s of all('[data-square]')) s.classList.toggle('is-here', !game.waiting || game.throws ? +s.dataset.square === game.plan : false)
  const own = OWN[lang], over = game.waiting && game.won
  const place = game.waiting && !game.won ? own.door : `${own.square} ${game.plan}. ${say(c.PLAN_NAMES[game.plan - 1])}`
  $('.told').innerHTML = `<b>${esc(place)}</b>${game.roll ? `<span>${own.threw} ${game.roll}${game.told ? `. ${own[game.told]}` : ''}</span>` : ''}`
  $('[data-roll]').textContent = say(over ? c.AGAIN : c.ROLL)
}
function roll() {
  if (game.waiting && game.won) game = { plan: c.GOAL, waiting: true, sixes: 0, began: 0, throws: 0, roll: 0, told: '' }
  else {
    // A fair throw: the bytes that would favour the low faces are thrown away.
    const byte = new Uint8Array(1), fair = 256 - (256 % c.FACES)
    do crypto.getRandomValues(byte); while (byte[0] >= fair)
    const n = (byte[0] % c.FACES) + 1, { plan, waiting, sixes, began } = game
    const to = c.landsOn(plan, waiting, sixes, began, n), aim = c.aimsAt(plan, waiting, sixes, began, n)
    game = {
      plan: to, waiting: c.waitsAfter(plan, waiting, sixes, began, n), sixes: c.sixesAfter(waiting, sixes, n), began: c.beganAfter(plan, waiting, sixes, began, n),
      throws: game.throws + 1, roll: n,
      told: !waiting && c.burns(n, sixes) ? 'burn' : !waiting && to === c.GOAL ? 'won' : to === plan ? 'stay' : to < aim ? 'snake' : to > aim ? 'arrow' : '',
    }
    game.won = !waiting && game.waiting
  }
  void fly(first(now) + game.roll)
  board()
}

// ---- Presses ------------------------------------------------------------------------------------------
document.addEventListener('click', e => {
  const b = e.target.closest('button')
  if (!b) return
  if (b.dataset.go) return show(b.dataset.go)
  if (b.dataset.pick) { answers[c.OBJ_FIELD] = b.dataset.pick; back(); fill(); return show(c.OBJ_OPENS) }
  if (b.dataset.field) { answers[b.dataset.field] = answers[b.dataset.field] === b.dataset.value ? '' : b.dataset.value; return fill() }
  if ('lang' in b.dataset) { lang = lang === 'ru' ? 'en' : 'ru'; return repaint() }
  if ('roll' in b.dataset) return roll()
  if ('edit' in b.dataset) return back()
})
function back() { if ($('form')) { $('form').hidden = false; $('.done').hidden = true } }
document.addEventListener('input', e => { if (e.target.name) { answers[e.target.name] = e.target.value; fill() } })
document.addEventListener('submit', send)
addEventListener('scroll', scroll, { passive: true })
try { app?.ready?.(); app?.expand?.() } catch { /* an old client knows fewer calls */ }

repaint()
void particles()
