import * as c from 't27:client'
import * as law from 't27:law'
import { esc, OWN, ownWord, page } from './page.js'
import { deck, scenes } from './scenes.js'

/** THE RUNNING APPLICATION: it shows, listens and asks the spec. Every "may I" is a function of a .t27 file. */
const facts = window.T27_APP
const slides = deck(c)
const $ = (q, from = document) => from.querySelector(q)
const all = (q, from = document) => [...from.querySelectorAll(q)]
const app = window.Telegram?.WebApp
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const asked = new URLSearchParams(location.search).get('lang')
const _availLangs = () => ['en', ...Object.keys(window.T27_APP || {}).filter(k => k !== 'marks' && k !== 'letters')]
const _pickLang = (code) => { const c = String(code || '').toLowerCase().slice(0,2); const a = _availLangs(); return a.includes(c) ? c : (c === 'he' && a.includes('he') ? 'he' : (c === 'ru' && a.includes('ru') ? 'ru' : 'en')) }
let lang = _pickLang(asked ?? app?.initDataUnsafe?.user?.language_code ?? navigator.language)
let now = c.SCREEN_IDS[0], dust = null, at = 0, flight = 0, answers = {}, tried = false, activeFilter = 'all'
let game = { plan: c.GOAL, waiting: true, sixes: 0, began: 0, throws: 0, roll: 0, told: '' }
const say = s => (lang === 'en' ? s : (facts[lang]?.[s] ?? facts.en?.[s] ?? s))
const ownFor = l => new Proxy(OWN.en, { get: (_, key) => ownWord(l, key) })
const first = id => slides.findIndex(s => s.screen === id)
const slideFor = (id, filter) => {
  const f = filter || 'all'
  const i = slides.findIndex(s => s.screen === id && (s.group ?? 'all') === f)
  return i >= 0 ? i : first(id)
}

// ---- CMS media runtime state ----
let cms = null
let mediaSelected = null // { kind: 'event'|'quest'|'tour'|'partner', id: string } | null
let shareItem = null // { kind, id } currently being shared

async function loadCms() {
  if (window.T27_CMS) { cms = window.T27_CMS; repaint(); return }
  try {
    const r = await fetch('/cms/' + c.ID)
    if (r.ok) { const j = await r.json(); if (j.ok) cms = j.data }
  } catch (e) { console.error('[app] cms', e) }
  repaint()
}

let returnScreen = null
function selectMedia(kind, id) {
  if (kind && now !== 'media') returnScreen = now
  mediaSelected = kind ? { kind, id } : null
  if (!kind) { try { const p = new URLSearchParams(location.search); ['event', 'quest', 'tour', 'partner', 'estate', 'about'].forEach(k => p.delete(k)); history.replaceState(null, '', '?' + p.toString()) } catch {} }
  repaint()
  if (kind) show('media', true)
  else show(returnScreen || 'catalog', true, activeFilter !== 'all' ? activeFilter : null)
}
function findItem(kind, id) {
  if (!cms) return null
  if (kind === 'event') return (cms.events || []).find(e => e.id === id)
  if (kind === 'quest') return (cms.quests || []).find(q => q.id === id)
  if (kind === 'tour') return (cms.tours || []).find(t => t.id === id)
  if (kind === 'partner') return (cms.partners || []).find(p => p.id === id)
  if (kind === 'estate') return (cms.estates || []).find(e => e.id === id)
  return null
}

// ---- Share ----
function shareUrl(kind, id) {
  if (kind === 'about') return `https://app.t27.ai/share/${c.ID}/about/1`
  return `https://app.t27.ai/share/${c.ID}/${kind}/${encodeURIComponent(id)}`
}
function shareItemData(kind, id) {
  if (kind === 'about') { const a = (cms && cms.about) || {}; return { title: a.title || c.NAME, description: a.text || '', cover: a.cover || '' } }
  const it = findItem(kind, id) || {}
  return { title: it.title || c.NAME, description: it.description || it.conditions || '', cover: it.cover || (it.gallery && it.gallery[0]) || '', date: it.date || '' }
}
function shareText(kind, id) {
  const d = shareItemData(kind, id)
  const desc = String(d.description || '').replace(/\s+/g, ' ').trim()
  return `${d.title}${desc ? '\n' + desc.slice(0, 180) : ''}\n${shareUrl(kind, id)}`
}
function setShareHint(key) {
  const h = $('.share-hint'); if (h) h.textContent = ownWord(lang, key) || ownWord(lang, 'hintTg')
}
function openShare(kind, id) {
  shareItem = { kind, id }
  const d = shareItemData(kind, id)
  const url = shareUrl(kind, id || '')
  const msg = `${d.title}${d.description ? ' — ' + String(d.description).replace(/\s+/g, ' ').slice(0, 140) : ''}`
  const tg = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(msg)}`
  const wa = `https://wa.me/?text=${encodeURIComponent(msg + '\n' + url)}`
  const modal = $('.share-modal')
  if (!modal) return
  const cv = $('.share-prev-cover', modal); if (cv) cv.style.backgroundImage = d.cover ? `url(${esc(d.cover)})` : 'none'
  const pt = $('.share-prev-title', modal); if (pt) pt.textContent = d.title
  const pd = $('.share-prev-desc', modal); if (pd) pd.textContent = String(d.description || '').replace(/\s+/g, ' ').slice(0, 120)
  const pu = $('.share-prev-url', modal); if (pu) pu.textContent = 'app.t27.ai'
  modal.querySelector('.share-tg').dataset.shareGo = tg
  modal.querySelector('.share-wa').dataset.shareGo = wa
  modal.querySelector('.share-ig').dataset.shareGo = 'ig'
  setShareHint('hintTg')
  modal.hidden = false
}
function closeShare() { const m = $('.share-modal'); if (m) m.hidden = true }
function openExternal(u) { if (window.Telegram?.WebApp?.openLink) window.Telegram.WebApp.openLink(u); else window.open(u, '_blank', 'noopener') }
function copyShareText() {
  const txt = shareItem ? shareText(shareItem.kind, shareItem.id) : location.href
  const done = () => setShareHint('copied')
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).then(done).catch(() => { fallbackCopy(txt); done() })
  else { fallbackCopy(txt); done() }
}
function fallbackCopy(txt) {
  const ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0'
  document.body.appendChild(ta); ta.select(); try { document.execCommand('copy') } catch {} ta.remove()
}
function wrapLines(ctx, text, x, y, maxW, lh, maxLines) {
  const words = String(text || '').replace(/\s+/g, ' ').split(' '), lines = []
  let line = ''
  for (const w of words) {
    const test = line ? line + ' ' + w : w
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w } else line = test
    if (lines.length >= maxLines) break
  }
  if (line && lines.length < maxLines) lines.push(line)
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh))
  return y + lines.length * lh
}
function loadImg(src) {
  return new Promise(res => {
    if (!src) return res(null)
    const im = new Image(); im.crossOrigin = 'anonymous'
    im.onload = () => res(im); im.onerror = () => res(null); im.src = src
  })
}
async function savePoster() {
  if (!shareItem) return false
  const d = shareItemData(shareItem.kind, shareItem.id)
  const W = 1080, H = 1350
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H
  const x = cv.getContext('2d')
  x.fillStyle = '#050507'; x.fillRect(0, 0, W, H)
  const im = await loadImg(d.cover)
  const topH = Math.round(H * 0.62)
  if (im) {
    const r = Math.max(W / im.width, topH / im.height), w = im.width * r, h = im.height * r
    x.drawImage(im, (W - w) / 2, (topH - h) / 2, w, h)
  } else { const g = x.createLinearGradient(0, 0, W, topH); g.addColorStop(0, '#222'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, W, topH) }
  const sh = x.createLinearGradient(0, topH * 0.45, 0, topH); sh.addColorStop(0, 'rgba(5,5,7,0)'); sh.addColorStop(1, 'rgba(5,5,7,1)')
  x.fillStyle = sh; x.fillRect(0, topH * 0.45, W, topH * 0.55)
  x.fillStyle = '#b0b0b0'; x.font = '600 28px Outfit, Arial, sans-serif'
  x.fillText(c.NAME, 64, topH + 30)
  x.fillStyle = '#f8f8f8'; x.font = '700 72px Outfit, Arial, sans-serif'
  let y = wrapLines(x, d.title, 64, topH + 120, W - 128, 82, 2)
  x.fillStyle = '#d0d0d0'; x.font = '400 36px Outfit, Arial, sans-serif'
  if (d.date) { x.fillText(new Date(d.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }), 64, y + 34); y += 62 }
  x.fillStyle = '#b0b0b0'; x.font = '400 32px Outfit, Arial, sans-serif'
  y = wrapLines(x, d.description, 64, y + 44, W - 128, 44, 4)
  x.fillStyle = '#f8f8f8'; x.font = '500 26px ui-monospace, Menlo, monospace'
  x.fillText(shareUrl(shareItem.kind, shareItem.id).replace(/^https?:\/\//, ''), 64, H - 64)
  const blob = await new Promise(res => cv.toBlob(res, 'image/png'))
  if (!blob) return false
  const file = new File([blob], c.ID + '-poster.png', { type: 'image/png' })
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: d.title }) ; return true } catch {} }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = c.ID + '-poster.png'
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  return true
}
async function prepareIg() {
  copyShareText()
  await savePoster()
  setShareHint('hintIgDone')
}

// ---- Lightbox ----
let lbList = [], lbAt = 0
function openLB(src, isVideo, list, idx) {
  lbList = list && list.length ? list : [{ src, video: isVideo }]
  lbAt = idx != null ? idx : 0
  renderLB()
}
function renderLB() {
  const lb = $('.lightbox'); if (!lb) return
  const it = lbList[lbAt] || {}
  const img = $('.lb-img', lb)
  if (it.video) { img.style.backgroundImage = 'none'; img.innerHTML = `<video controls autoplay playsinline src="${esc(it.video)}"></video>` }
  else { img.innerHTML = ''; img.style.backgroundImage = `url(${esc(it.src)})` }
  const prev = $('.lb-prev', lb), next = $('.lb-next', lb), many = lbList.length > 1
  if (prev) prev.hidden = !many; if (next) next.hidden = !many
  lb.hidden = false
}
function lbStep(d) { if (lbList.length < 2) return; const v = $('.lb-img video'); if (v) v.pause(); lbAt = (lbAt + d + lbList.length) % lbList.length; renderLB() }
function closeLB() { const lb = $('.lightbox'); if (lb) { lb.hidden = true; const img = $('.lb-img', lb); if (img) { img.innerHTML = ''; img.style.backgroundImage = '' } } }

function paint() {
  const old = $('.plate')
  const box = document.createElement('div')
  box.innerHTML = page(c, law, facts, lang, cms, { mediaSelected })
  if (old) {
    // keep the live particle plate (WebGL canvas + SVG) in the DOM: language changes must never detach it
    const fresh = $('.plate', box)
    if (fresh) fresh.remove()
    old.after(...box.children)
  } else document.body.prepend(...box.children)
  document.documentElement.lang = lang
  document.documentElement.dir = lang === "he" ? "rtl" : "ltr"
}
// hard link: every repaint/language switch rebakes the dust deck for the new language on the same mounted field
let dustSync = 0
function syncDust() {
  if (!dust) return
  const mine = ++dustSync
  dust.deck(build, at, () => {}).catch(e => {
    if (mine !== dustSync) return
    console.error('[app] particles deck', e)
    // a failed rebake must not kill the already mounted dust field
    if (!document.querySelector('.t27-dust-board')) still(e)
  })
}
function repaint() {
  all('body > .bar, body > main, body > .tabs, body > .lightbox, body > .share-modal').forEach(e => e.remove())
  paint(); remeasure(); show(now, false, activeFilter !== 'all' ? activeFilter : null); fill(); board()
  bindMedia()
  bindDeepLink()
  syncDust()
}

const track = () => $('.track')
let trackTop = 0, trackWay = 0, slideNow = -1
function remeasure() {
  const t = track()
  if (!t) { trackWay = 0; return }
  const r = t.getBoundingClientRect()
  trackTop = r.top + scrollY
  trackWay = r.height - innerHeight
}
function story() {
  const n = c.SLIDE_WORDS.length - 1
  return trackWay > 0 ? Math.min(n, Math.max(0, ((scrollY - trackTop) / trackWay) * n)) : 0
}
function rest(x) {
  const base = Math.floor(x), hold = law.STORY_HOLD_PCT / 100
  const t = Math.min(1, Math.max(0, (x - base - hold) / (1 - 2 * hold)))
  return base + t * t * (3 - 2 * t)
}
const group = id => slides.flatMap((s, i) => (s.screen === id ? [i] : []))
let hand = group(now), trip = 0
const seat = slide => hand.lastIndexOf(slide)
function move(to) { at = to; dust?.at(to) }
async function fly(slide) {
  cancelAnimationFrame(flight)
  const mine = ++trip, opens = slides[slide].screen
  if (!hand.slice(-1).some(i => slides[i].screen === opens)) {
    hand = [hand[Math.round(at)], ...group(opens)]
    at = Math.max(0, hand.lastIndexOf(slide))
    landing = Infinity
    if (dust) try { await dust.deck(build, at, () => {}) } catch (e) { console.error('[app] particles deck', e) }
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
    if (trackWay <= 0) remeasure()
    plate.style.transform = ''
    const x = story()
    slideNow = Math.round(x)
    all('.slides article').forEach((a, i) => a.classList.toggle('is-now', i === slideNow))
    if (!flying()) move(seat(0) + rest(x))
  } else plate.style.transform = ''
}
function show(id, moves = true, filter = null) {
  now = id
  try {
    const p = new URLSearchParams(location.search)
    p.set('screen', id)
    if (filter != null) { if (filter) p.set('filter', filter); else p.delete('filter') }
    history.pushState(null, '', '?' + p.toString())
  } catch {}
  for (const s of all('.screen')) s.hidden = s.id !== id
  document.body.dataset.screen = id
  if (!hand.some(i => slides[i].screen === id)) { hand = group(id); at = Math.max(0, hand.lastIndexOf(slideFor(id, filter))); syncDust() }
  remeasure()
  const _tb = all('.tabs [data-go]'); const _m = _tb.filter(b => b.dataset.go === id); const _p = _m.find(b => filter && b.dataset.filter === filter) ?? _m.find(b => b.dataset.filter === 'tours') ?? _m[0]; for (const b of _tb) b === _p ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')
  if (moves) { scrollTo(0, 0); void fly(slideFor(id, filter)) }
  if (filter) filterVisual(filter)
  scroll()
}
// ---- Filtering + URL ----
function filterVisual(name) {
  const f = name || 'all'
  activeFilter = f
  document.querySelectorAll('.objects li').forEach(li => { li.style.display = (f === 'all' || li.dataset.group === f) ? '' : 'none' })
  document.querySelectorAll('.filters [data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === f)))
  const scr = $('.screen:not([hidden])')
  const lead = scr && $('.filters', scr) ? $('.head .lead', scr) : null
  if (lead && c.FILTER_LINES?.length) {
    const k = ['tours', 'events', 'quests', 'estates'].indexOf(f)
    lead.textContent = say(k >= 0 ? c.FILTER_LINES[k] : c.SCREEN_LINES[1])
  }
}
function applyFilter(name) {
  filterVisual(name)
  if (now !== c.SCREEN_IDS[0]) void fly(slideFor(now, name && name !== 'all' ? name : null))
  try {
    const p = new URLSearchParams(location.search)
    p.set('screen', now)
    if (name && name !== 'all') p.set('filter', name); else p.delete('filter')
    history.pushState(null, '', '?' + p.toString())
  } catch {}
}
// ---- Router: unique URL per screen ----
function initRouter() {
  const p = new URLSearchParams(location.search)
  const screen = p.get('screen')
  if (screen && c.SCREEN_IDS.includes(screen)) { now = screen; return screen }
  return null
}
addEventListener('popstate', e => {
  const p = new URLSearchParams(location.search)
  const screen = p.get('screen')
  if (screen && c.SCREEN_IDS.includes(screen) && screen !== now) show(screen, false)
})
const build = () => {
  // an open card uses its own title as the dust title of the detail view
  let spec = c
  if (mediaSelected) {
    const k = c.SCREEN_IDS.indexOf('media'), it = findItem(mediaSelected.kind, mediaSelected.id)
    if (k >= 0 && it && it.title) { const w = [...c.SCREEN_WORDS]; w[k] = it.title; spec = { ...c, SCREEN_WORDS: w } }
  }
  const all = scenes(spec, law, facts, lang, innerWidth, innerHeight, floor()); return hand.map(i => all[i])
}
function floor() {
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
  document.documentElement.classList.remove('is-booting')
}
async function particles() {
  if (calm || !document.createElement('canvas').getContext('webgl2')) return still()
  document.body.classList.remove('is-still')
  try {
    for (let i = 0; i < 100 && !window.T27Dust; i++) await new Promise(r => setTimeout(r, 20))
    if (!window.T27Dust) return still()
    await window.T27Dust.mount($('.plate'))
    dust = window.T27Dust
    if (now !== c.SCREEN_IDS[0]) { const s = hand.lastIndexOf(slideFor(now, activeFilter)); if (s >= 0) at = s }
    await dust.deck(build, at, scroll)
    document.body.dataset.dust = 'on'
    // show the page only after the field has painted its first frame: no plain-text flash
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    document.body.classList.remove('is-still')
    document.documentElement.classList.remove('is-booting')
  } catch (e) { still(e) }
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
    case 'contact': return law.contactOk((v.match(/\\d/g) ?? []).length, v.startsWith('@') ? (/^@\\w+$/.test(v) ? v.length - 1 : 1) : 0) && (v.startsWith('@') || /^[+\\d\\s()-]+$/.test(v))
    case 'date': {
      const [y, m, d] = v.split('-').map(Number), t = new Date()
      return !!d && law.dateOk(Math.round((Date.UTC(y, m - 1, d) - Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5))
    }
    default: return true
  }
}
const filled = id => !!(answers[id] ?? '').trim()
const blocks = id => law.fieldBlocks(shown(id), c.FIELD_NEEDED[index(id)], filled(id), valid(id))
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
  if (c.FIELD_KINDS[k] === 'object') { const n = c.OBJ_NAMES[c.OBJ_IDS.indexOf(v)]; if (!n) { const it = cms && [...(cms.events || []), ...(cms.quests || []), ...(cms.tours || []), ...(cms.estates || [])].find(x => x.id === v); return (it && it.title) || v } return say(c.OBJ_OPENS ? n : n) }
  if (c.FIELD_KINDS[k] === 'date') return new Date(`${v}T00:00`).toLocaleDateString(lang)
  return c.FIELD_KINDS[k] === 'choice' ? say(v) : v
}
async function send(e) {
  e.preventDefault()
  tried = true; fill()
  const stop = c.FIELD_IDS.filter(blocks)
  if (!law.maySend(stop.length)) {
    const f = $(`.field[data-id=\"${stop[0]}\"]`)
    f.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' })
    return $('input, textarea, button', f).focus({ preventScroll: true })
  }
  const body = request(), to = window.T27_RECEIVER
  let yes = false
  if (to) try { yes = (await to({ app: c.ID, ...body })) === true } catch (err) { console.error('[app] receiver', err) }
  const own = ownFor(lang), sent = law.saysSent(!!to, yes), done = $('.done')
  done.innerHTML = `<h2>${sent ? own.sent : own.kept}</h2><dl>${Object.keys(body).map(id => `<dt>${esc(say(c.FIELD_ASKS[index(id)]))}</dt><dd>${esc(answered(id))}</dd>`).join('')}</dl>${sent ? '' : `<p class="note">${to ? own.refused : own.nobody}</p>`}<button type="button" class="kit-quiet wide" data-edit>${own.edit}</button>`
  done.hidden = false; $('form').hidden = true
  scrollTo(0, 0); done.focus({ preventScroll: true })
}
// ---- The board ----------------------------------------------------------------------------------------
function board() {
  if (!$('.board')) return
  for (const s of all('[data-square]')) s.classList.toggle('is-here', !game.waiting || game.throws ? +s.dataset.square === game.plan : false)
  const own = ownFor(lang), over = game.waiting && game.won
  const place = game.waiting && !game.won ? own.door : `${own.square} ${game.plan}. ${say(c.PLAN_NAMES[game.plan - 1])}`
  $('.told').innerHTML = `<b>${esc(place)}</b>${game.roll ? `<span>${own.threw} ${game.roll}${game.told ? `. ${own[game.told]}` : ''}</span>` : ''}`
  $('[data-roll]').textContent = say(over ? c.AGAIN : c.ROLL)
}
function roll() {
  if (game.waiting && game.won) game = { plan: c.GOAL, waiting: true, sixes: 0, began: 0, throws: 0, roll: 0, told: '' }
  else {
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
// ---- Media event binding ----------------------------------------------------------------
function galleryList() {
  const out = []
  all('.gal-slide').forEach(sl => { if (sl.dataset.video) out.push({ video: sl.dataset.video }); else if (sl.dataset.src) out.push({ src: sl.dataset.src }) })
  return out
}
function bindMedia() {
  document.querySelectorAll('.home-card[data-quest], .feature-card[data-event], .feature-card[data-quest], .feature-card[data-tour], .feature-card[data-estate], .home-event[data-event], .home-partner[data-partner], .media-card[data-event], .media-card[data-quest], .media-card[data-tour], .media-card[data-partner], .media-card[data-estate]').forEach(el => {
    el.onclick = e => {
      if (e.target.closest('button, a')) return
      const kind = Object.keys(el.dataset).find(k => k === 'event' || k === 'quest' || k === 'tour' || k === 'partner' || k === 'estate')
      if (kind) selectMedia(kind, el.dataset[kind])
    }
  })
  all('.gal-slide').forEach(sl => sl.onclick = e => {
    if (e.target.closest('.gal-play')) return
    const list = galleryList(); const i = list.findIndex(x => !x.video && x.src === sl.dataset.src)
    if (sl.dataset.src) openLB(sl.dataset.src, false, list, i < 0 ? 0 : i)
  })
  all('.gal-play').forEach(pl => pl.onclick = e => { e.stopPropagation(); const v = pl.closest('.gal-video').dataset.video; if (!v) return; const list = galleryList(); const i = list.findIndex(x => x.video === v); openLB(v, true, list, i < 0 ? 0 : i) })
  const lb = $('.lightbox')
  if (lb) {
    lb.onclick = e => {
      if (e.target.closest('[data-lb-nav]')) { lbStep(+e.target.closest('[data-lb-nav]').dataset.lbNav); return }
      if (e.target === lb || e.target.closest('[data-media-close-lb]')) closeLB()
    }
    const cls = lb.querySelector('[data-media-close-lb]'); if (cls) cls.onclick = closeLB
    let tx = 0, ty = 0
    lb.ontouchstart = e => { const t = e.changedTouches[0]; tx = t.clientX; ty = t.clientY }
    lb.ontouchend = e => { const t = e.changedTouches[0]; const dx = t.clientX - tx, dy = t.clientY - ty; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) lbStep(dx < 0 ? 1 : -1) }
  }
  const sm = $('.share-modal')
  if (sm) {
    sm.onclick = e => {
      const b = e.target.closest('button')
      if (!b) { if (e.target === sm) closeShare(); return }
      const go = b.dataset.shareGo
      if (go === 'ig') { prepareIg(); return }
      if (go) { openExternal(go); closeShare(); return }
      if ('shareCopy' in b.dataset) { copyShareText(); return }
      if ('shareSave' in b.dataset) { savePoster().then(() => setShareHint('posterSaved')); return }
      if ('shareClose' in b.dataset) { closeShare(); return }
    }
  }
}
// deep link: open a media item from URL params
function bindDeepLink() {
  if (mediaSelected) return
  const p = new URLSearchParams(location.search)
  for (const kind of ['event', 'quest', 'tour', 'partner', 'estate']) {
    if (p.has(kind)) { selectMedia(kind, p.get(kind)); return }
  }
  if (p.has('about') && cms && cms.about) { selectMedia('about', 'about'); return }
}
// ---- Presses ------------------------------------------------------------------------------------------
document.addEventListener('click', e => {
  const b = e.target.closest('button')
  if (!b) return
  if (b.dataset.go) {
    if (b.dataset.filter) filterVisual(b.dataset.filter)
    return show(b.dataset.go, true, b.dataset.filter || null)
  }
  if (b.dataset.filter) return applyFilter(b.dataset.filter)
  if (b.dataset.pick) { answers[c.OBJ_FIELD] = b.dataset.pick; back(); fill(); return show(c.OBJ_OPENS) }
  if (b.dataset.field) { answers[b.dataset.field] = answers[b.dataset.field] === b.dataset.value ? '' : b.dataset.value; return fill() }
  if ('roll' in b.dataset) return roll()
  if ('edit' in b.dataset) return back()
  if (b.classList.contains('media-book')) {
    const kind = ['event', 'quest', 'tour', 'partner', 'estate'].find(k => b.dataset[k])
    if (kind) { answers[c.OBJ_FIELD] = b.dataset[kind]; back(); fill(); return show(c.OBJ_OPENS) }
  }
  if (b.dataset.lbNav) { lbStep(+b.dataset.lbNav); return }
  if (b.dataset.event) return selectMedia('event', b.dataset.event)
  if (b.dataset.quest) return selectMedia('quest', b.dataset.quest)
  if (b.dataset.tour) return selectMedia('tour', b.dataset.tour)
  if (b.dataset.partner) return selectMedia('partner', b.dataset.partner)
  if (b.dataset.estate) return selectMedia('estate', b.dataset.estate)
  if ('mediaBack' in b.dataset) return selectMedia(null)
  if (b.dataset.mediaCloseLb) return closeLB()
  if (b.dataset.share) { const [kind, id] = b.dataset.share.split(':'); openShare(kind, id); return }
  if (b.dataset.shareGo === 'ig') return prepareIg()
  if (b.dataset.shareGo) { openExternal(b.dataset.shareGo); closeShare(); return }
  if ('shareCopy' in b.dataset) return copyShareText()
  if ('shareSave' in b.dataset) { savePoster().then(() => setShareHint('posterSaved')); return }
  if (b.dataset.shareClose) { closeShare(); return }
})
function back() { if ($('form')) { $('form').hidden = false; $('.done').hidden = true } }
document.addEventListener('input', e => { if (e.target.name) { answers[e.target.name] = e.target.value; fill() } })
document.addEventListener('submit', send)
addEventListener('scroll', scroll, { passive: true })
addEventListener('resize', remeasure)
try { app?.ready?.(); app?.expand?.() } catch { /* an old client knows fewer calls */ }


// ---- CMS admin (open: ?admin=1) --------------------------------------------------------
let adminData = null, adminSec = 'events', adminAt = -1
const ADMIN_SECTIONS = [['events', 'Мероприятия'], ['quests', 'Квесты'], ['tours', 'Туры'], ['estates', 'Виллы'], ['partners', 'Партнёры'], ['about', 'Об агентстве']]
const ADMIN_GENERIC = [['items', 'Карточки'], ['about', 'О приложении']]
function adminIsMedia() { const d = adminData || {};   return ['events', 'quests', 'tours', 'estates', 'partners'].some(k => Array.isArray(d[k]) && d[k].length) || !!(d.about && (d.about.title || d.about.text)) }
function adminSections() { return adminIsMedia() ? ADMIN_SECTIONS : ADMIN_GENERIC }
function adminBot() { return (cms && cms.admin_bot) || window.T27_ADMIN_BOT || '' }
function adminList() { return adminSec === 'about' ? [{ id: 'about', ...adminData.about }] : (adminData[adminSec] || []) }
function adminSaveData(i, patch) { if (adminSec === 'about') adminData.about = { ...adminData.about, ...patch }; else if (adminAt >= 0) Object.assign(adminData[adminSec][adminAt], patch); if (i != null && adminSec === 'about') {} }
function openAdmin() {
  if (!cms) return
  adminData = JSON.parse(JSON.stringify(cms))
  if (!adminData.about) adminData.about = { title: adminIsMedia() ? 'Об агентстве' : c.NAME, text: '', cover: '' }
  adminSec = adminSections()[0][0]
  let box = $('#admin')
  if (!box) { box = document.createElement('div'); box.className = 'admin'; box.id = 'admin'; document.body.appendChild(box) }
  fetch('/builder-api/admin/me', { credentials: 'same-origin' }).then(r => r.json()).then(j => {
    if (j && j.ok) { adminAt = adminList().length ? 0 : -1; return renderAdmin() }
    const initData = window.Telegram?.WebApp?.initData || ''
    if (!initData) return renderAdminGate(adminBot() ? `Вход в админку только через Telegram. Откройте приложение из бота @${adminBot()}.` : 'Вход в админку только через Telegram. Откройте приложение из бота этого клиента.')
    return fetch('/builder-api/admin/tg', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ initData, app: c.ID }) })
      .then(r => r.json().catch(() => ({})))
      .then(t => {
        if (t && t.ok) { adminAt = adminList().length ? 0 : -1; return renderAdmin() }
        renderAdminGate(t && t.error === 'not_admin' ? `Этот Telegram-аккаунт не в списке администраторов ${c.NAME}.` : 'Не удалось войти через Telegram. Закройте и откройте приложение из бота ещё раз.')
      })
  }).catch(() => renderAdminGate())
}
function renderAdminGate(msg) {
  const box = $('#admin'); if (!box) return
  const bot = adminBot()
  const link = bot ? `<a class="kit-primary ad-tg-btn" href="https://t.me/${esc(bot)}" target="_blank" rel="noopener">Открыть бота в Telegram</a>` : ''
  box.innerHTML = `<div class="ad-card"><div class="ad-login"><b>${esc(c.NAME)} · Админка</b><p>${esc(msg || 'Вход только через Telegram.')}</p>${link}<button type="button" class="kit-quiet" data-ad-close>Закрыть</button></div></div>`
  box.onclick = e => { const b = e.target.closest('button'); if (b && 'adClose' in b.dataset) closeAdmin(false) }
  box.onchange = null
}
function closeAdmin(save) {
  const b = $('#admin'); if (b) b.remove()
  if (save && adminData) { cms = adminData; repaint() }
}
async function uploadMedia(file, cb) {
  if (!file) return
  const fr = new FileReader()
  fr.onload = async () => {
    const r = await fetch('/builder-api/upload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ app: c.ID, dataUrl: fr.result }) }).then(r => r.json()).catch(() => ({}))
    if (r.ok && r.url) cb(r.url); else alert('Ошибка загрузки: ' + (r.error || 'нет ответа'))
  }
  fr.readAsDataURL(file)
}
function renderAdmin() {
  const box = $('#admin'); if (!box) return
  const list = adminList(); if (adminAt >= list.length) adminAt = list.length - 1
  const item = adminAt >= 0 ? list[adminAt] : null
  const f = (key, label, tag = 'input', extra = '') => {
    const val = item ? (item[key] ?? '') : ''
    if (tag === 'textarea') return `<label class="ad-f"><span>${label}</span><textarea data-ad-field="${key}" ${extra}>${esc(val)}</textarea></label>`
    if (tag === 'check') return `<label class="ad-f ad-check"><input type="checkbox" data-ad-field="${key}" ${val ? 'checked' : ''}><span>${label}</span></label>`
    return `<label class="ad-f"><span>${label}</span><input data-ad-field="${key}" value="${esc(val)}" ${extra}></label>`
  }
  const mediaBlock = (key, label) => {
    if (!item) return ''
    const urls = key === 'cover' ? [item.cover].filter(Boolean) : (item.gallery || [])
    return `<div class="ad-media"><div class="ad-media-head"><b>${label}</b><label class="kit-chip ad-upload">＋ Загрузить<input type="file" accept="${key === 'video' ? 'video/*' : 'image/*'}" data-ad-upload="${key}" hidden></label></div>
      <div class="ad-media-list">${urls.map((u, i) => `<div class="ad-thumb" style="background-image:url(${esc(u)})">${key === 'cover' ? '' : `<div class="ad-thumb-bar"><button type="button" data-ad-cover="${i}" title="Сделать обложкой">★</button><button type="button" data-ad-up="${i}" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" data-ad-down="${i}" ${i === urls.length - 1 ? 'disabled' : ''}>↓</button><button type="button" data-ad-del="${i}">✕</button></div>`}</div>`).join('')}</div>
      ${key === 'video' ? '' : `<div class="ad-url"><input data-ad-url="${key}" placeholder="URL фото" value=""><button type="button" class="kit-quiet" data-ad-addurl="${key}">Добавить URL</button></div>`}
      ${key === 'video' ? `<input data-ad-field="video" placeholder="URL видео" value="${esc(item.video || '')}">` : ''}
    </div>`
  }
  let form = ''
  if (adminSec === 'about') {
    form = `${f('title', 'Заголовок')}${mediaBlock('cover', 'Обложка')}${f('text', 'Текст', 'textarea')}`
  } else if (item) {
    if (adminSec === 'items') form = `${f('title', 'Название')}${f('description', 'Описание', 'textarea')}${mediaBlock('cover', 'Обложка')}${mediaBlock('gallery', 'Фото галереи')}`
    else if (adminSec === 'partners') form = `${f('title', 'Название')}${f('description', 'Короткое описание', 'textarea')}${mediaBlock('cover', 'Обложка')}${f('link', 'Ссылка (https://… или https://t.me/…)')}${f('button', 'Текст кнопки')}`
    else if (adminSec === 'estates') form = `${f('title', 'Название')}${f('price', 'Цена (от $220 000)')}${f('specs', 'Коротко (13 вилл · 1–2 спальни · бассейн 90 м²)')}${f('status', 'Статус (3 виллы в продаже)')}${f('description', 'Описание', 'textarea')}${mediaBlock('cover', 'Главное фото (обложка)')}${mediaBlock('gallery', 'Фото галереи')}${f('link', 'Ссылка на презентацию (https://…)')}${f('button', 'Текст кнопки презентации')}`
    else form = `${f('title', 'Название')}${adminSec === 'events' ? f('date', 'Дата (2027-01-10)', 'input', 'type="date"') + f('conditions', 'Условия') + f('is_secret', 'Секретное событие', 'check') : ''}${f('description', 'Описание (программа)', 'textarea')}${mediaBlock('cover', 'Главное фото (обложка)')}${mediaBlock('gallery', 'Фото галереи (★ — обложка, ↑↓ — порядок, ✕ — удалить)')}${mediaBlock('video', 'Видео')}`
  }
  box.innerHTML = `<div class="ad-card"><header class="ad-head"><b>${esc(c.NAME)} · Админка</b><div class="ad-tabs">${adminSections().map(([k, l]) => `<button type="button" class="kit-chip ${k === adminSec ? 'active' : ''}" data-ad-sec="${k}">${l}</button>`).join('')}</div><span class="ad-status" id="adStatus"></span><button type="button" class="kit-primary" data-ad-save>Сохранить</button><button type="button" class="kit-quiet" data-ad-logout>Выйти</button><button type="button" class="kit-quiet" data-ad-close>Закрыть</button></header>
    <div class="ad-body"><aside class="ad-side"><div class="ad-list">${list.map((it, i) => `<button type="button" class="ad-li ${i === adminAt ? 'active' : ''}" data-ad-pick="${i}">${esc(it.title || (adminSec === 'about' ? (adminIsMedia() ? 'Об агентстве' : 'О приложении') : it.id))}</button>`).join('') || '<p class="ad-empty">Пусто</p>'}</div>${adminSec !== 'about' ? `<div class="ad-side-btns"><button type="button" class="kit-quiet" data-ad-add>＋ Добавить</button>${item ? `<button type="button" class="kit-quiet" data-ad-remove>Удалить</button>` : ''}</div>` : ''}</aside>
    <div class="ad-form">${form || '<p class="ad-empty">Выберите элемент или добавьте новый.</p>'}<div class="ad-form-btns">${item && adminSec !== 'about' ? `<button type="button" class="kit-quiet" data-ad-up-item>↑ Выше</button><button type="button" class="kit-quiet" data-ad-down-item>↓ Ниже</button>` : ''}</div></div></div></div>`
  bindAdmin()
}
function readAdminForm() {
  const box = $('#admin'); if (!box || adminAt < 0) return
  const list = adminList(), item = list[adminAt]; if (!item) return
  all('[data-ad-field]', box).forEach(el => {
    const k = el.dataset.adField
    item[k] = el.type === 'checkbox' ? el.checked : el.value
  })
}
function bindAdmin() {
  const box = $('#admin'); if (!box) return
  const save = async () => {
    readAdminForm()
    if (adminSec !== 'about' && adminAt >= 0) { const it = adminList()[adminAt]; if (!it.id) it.id = String(it.title || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item' }
    const st = $('#adStatus')
    const r = await fetch('/builder-api/cms/' + c.ID, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: adminData }) }).then(r => r.json()).catch(() => ({}))
    if (r.ok) { cms = JSON.parse(JSON.stringify(adminData)); repaint(); if (st) { st.textContent = 'Сохранено ✓'; setTimeout(() => { if (st) st.textContent = '' }, 2500) } }
    else if (st) st.textContent = r.error === 'auth_required' ? 'Сессия истекла — войдите снова' : 'Ошибка: ' + (r.error || 'нет ответа')
  }
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return
    const d = b.dataset
    if ('adSave' in d) return save()
    if ('adLogout' in d) { fetch('/builder-api/admin/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {}); return closeAdmin(false) }
    if ('adClose' in d) return closeAdmin(false)
    if (d.adSec) { readAdminForm(); adminSec = d.adSec; adminAt = adminSec === 'about' ? 0 : (adminList().length ? 0 : -1); return renderAdmin() }
    if (d.adPick) { readAdminForm(); adminAt = +d.adPick; return renderAdmin() }
    if ('adAdd' in d) { readAdminForm(); const L = adminData[adminSec] || (adminData[adminSec] = []); const blank = adminSec === 'items' ? { id: '', title: 'Новая карточка', description: '', cover: '', gallery: [], video: '' } : adminSec === 'partners' ? { id: '', title: 'Новый партнёр', description: '', cover: '', link: '', button: 'Связаться' } : adminSec === 'events' ? { id: '', title: 'Новое событие', date: new Date().toISOString().slice(0, 10), conditions: '', description: '', cover: '', gallery: [], video: '', is_secret: false } : adminSec === 'estates' ? { id: '', title: 'Новый объект', price: '', specs: '', status: '', description: '', cover: '', gallery: [], video: '', link: '', button: '' } : { id: '', title: adminSec === 'quests' ? 'Новый квест' : 'Новый тур', description: '', cover: '', gallery: [], video: '' }; L.push(blank); adminAt = L.length - 1; return renderAdmin() }
    if ('adRemove' in d) { if (!confirm('Удалить этот элемент?')) return; adminData[adminSec].splice(adminAt, 1); adminAt = Math.min(adminAt, adminList().length - 1); return renderAdmin() }
    if ('adUpItem' in d) { readAdminForm(); if (adminAt > 0) { const L = adminData[adminSec]; [L[adminAt - 1], L[adminAt]] = [L[adminAt], L[adminAt - 1]]; adminAt--; renderAdmin() } return }
    if ('adDownItem' in d) { readAdminForm(); const L = adminData[adminSec]; if (adminAt < L.length - 1) { [L[adminAt + 1], L[adminAt]] = [L[adminAt], L[adminAt + 1]]; adminAt++; renderAdmin() } return }
    if (d.adCover != null) { readAdminForm(); const it = adminList()[adminAt], i = +d.adCover; const url = it.gallery[i]; it.gallery = [url, ...it.gallery.filter((_, k) => k !== i)]; it.cover = url; return renderAdmin() }
    if (d.adUp != null) { readAdminForm(); const g = adminList()[adminAt].gallery, i = +d.adUp; if (i > 0) { [g[i - 1], g[i]] = [g[i], g[i - 1]]; renderAdmin() } return }
    if (d.adDown != null) { readAdminForm(); const g = adminList()[adminAt].gallery, i = +d.adDown; if (i < g.length - 1) { [g[i + 1], g[i]] = [g[i], g[i + 1]]; renderAdmin() } return }
    if (d.adDel != null) { readAdminForm(); const it = adminList()[adminAt], i = +d.adDel; it.gallery.splice(i, 1); if (it.cover === it.gallery[i]) it.cover = it.gallery[0] || ''; return renderAdmin() }
    if (d.adAddurl) { readAdminForm(); const it = adminList()[adminAt], inp = $('[data-ad-url="' + d.adAddurl + '"]', box), u = (inp?.value || '').trim(); if (!u) return; if (d.adAddurl === 'cover') it.cover = u; else it.gallery = [...(it.gallery || []), u]; return renderAdmin() }
  }
  box.onchange = e => {
    const up = e.target.closest('[data-ad-upload]'); if (!up) return
    const key = up.dataset.adUpload
    uploadMedia(e.target.files[0], url => {
      readAdminForm(); const it = adminList()[adminAt]; if (!it) return
      if (key === 'cover') it.cover = url
      else if (key === 'gallery') { it.gallery = [...(it.gallery || []), url]; if (!it.cover) it.cover = url }
      else if (key === 'video') { it.video = url; readAdminForm() }
      renderAdmin()
    })
  }
}

// ---- onboarding (welcome) overlay ----------------------------------------------
function openOnboard() {
  if ($('.onboard-modal')) return
  const modal = document.createElement('div')
  modal.className = 'onboard-modal'
  const steps = c.SLIDE_WORDS.map((w, k) => ({ title: say(w), text: say(c.SLIDE_LINES[k] ?? '') }))
  let at = 0
  const render = () => {
    const s = steps[at]
    modal.innerHTML = `<div class="onboard-card">
      <button type="button" class="onboard-close" data-onboard-close aria-label="close">✕</button>
      <p class="onboard-step">${at + 1} / ${steps.length}</p>
      <h2>${esc(s.title)}</h2>
      <p class="onboard-text">${esc(s.text)}</p>
      <div class="onboard-actions">
        ${at > 0 ? `<button type="button" class="kit-quiet" data-onboard-prev>${esc(say('Back'))}</button>` : ''}
        ${at < steps.length - 1 ? `<button type="button" class="kit-primary" data-onboard-next>${esc(say('Next'))}</button>` : `<button type="button" class="kit-primary" data-onboard-close>${esc(say('Done'))}</button>`}
      </div>
    </div>`
  }
  render()
  modal.addEventListener('click', e => {
    if (e.target === modal || e.target.closest('[data-onboard-close]')) { modal.remove(); return }
    if (e.target.closest('[data-onboard-next]')) { at = Math.min(steps.length - 1, at + 1); render() }
    if (e.target.closest('[data-onboard-prev]')) { at = Math.max(0, at - 1); render() }
  })
  document.body.appendChild(modal)
}
document.addEventListener('click', e => { if (e.target.closest('[data-onboard]')) { e.preventDefault(); openOnboard() } })

document.addEventListener('click', e => {
  const t = e.target.closest('[data-lang-toggle]')
  if (t) {
    const picker = t.closest('.lang-picker'), menu = picker && $('.lang-menu', picker)
    if (!menu) return
    const open = menu.hidden
    menu.hidden = !open
    t.setAttribute('aria-expanded', String(open))
    return
  }
  const b = e.target.closest('[data-lang-set]')
  if (b && b.dataset.langSet) { lang = b.dataset.langSet; repaint(); return }
  if (!e.target.closest('.lang-picker')) all('.lang-menu').forEach(m => { m.hidden = true }), all('[data-lang-toggle]').forEach(x => x.setAttribute('aria-expanded', 'false'))
})
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  all('.lang-menu').forEach(m => { m.hidden = true })
  all('[data-lang-toggle]').forEach(x => x.setAttribute('aria-expanded', 'false'))
})
document.addEventListener('change', e => {
  const s = e.target.closest('select[data-lang-select]')
  if (!s) return
  lang = s.value
  repaint()
})

// bootstrap: load CMS then paint
const initialFilter = new URLSearchParams(location.search).get('filter')
if (initialFilter && initialFilter !== 'all') activeFilter = initialFilter
const r0 = initRouter()
if (r0) show(r0, false, activeFilter !== 'all' ? activeFilter : null)
loadCms().then(() => {
  if (initialFilter && initialFilter !== 'all') applyFilter(initialFilter)
  void particles()
  if (new URLSearchParams(location.search).has('admin')) openAdmin()
})
