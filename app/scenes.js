/**
 * WHAT THE PARTICLES DRAW. Every screen is a slide of one deck, so the same grains fly from the story into the
 * list, the form and the faces of the die. Places are counted from the size of the screen, none is written down.
 */
const SPACE = 300
const INK = '#f8f8f8', DUST = '#b0b0b0'

export function scenes(c, law, facts, lang, W, H, floor) {
  const say = s => (lang === 'en' ? s : (facts[lang]?.[s] ?? facts.en?.[s] ?? s))
  const rtl = text => /[\u0590-\u05FF]/.test(text)
  const wide = row => [...row].reduce((sum, ch) => sum + (facts.letters[ch]?.[0] ?? SPACE), 0)
  const row = (text, x, y, size) => {
    let pen = -wide(text) / 2
    const inside = (rtl(text) ? [...text].reverse() : [...text]).map(ch => {
      const g = facts.letters[ch], at = pen
      pen += g?.[0] ?? SPACE
      return g ? `<path transform="translate(${at} 0)" d="${g[1]}"/>` : ''
    }).join('')
    return `<g transform="translate(${x} ${y}) scale(${size / 1000})" fill="${INK}">${inside}</g>`
  }
  const fit = (text, w, h) => {
    const parts = text.split(' ')
    const ways = [[text], ...parts.slice(1).map((_, i) => [parts.slice(0, i + 1).join(' '), parts.slice(i + 1).join(' ')])]
    return ways.map(rows => ({ rows, size: Math.min(law.LETTER_MAX, (w / Math.max(...rows.map(wide))) * 1000, h / (rows.length * 1.12)) }))
      .reduce((a, b) => (b.size > a.size + 0.5 ? b : a))
  }
  const scene = (word, figure, top, room, rings) => {
    const art = Math.min(room * (word ? 0.56 : 0.9), W * 0.6, 380)
    const set = word ? fit(say(word), W * 0.82, room - art - 20) : { rows: [], size: 0 }
    const block = set.rows.length * set.size * 1.12
    const y = top + (room - art - block - (word ? 20 : 0)) / 2
    const cx = W / 2, cy = y + art / 2, side = rings ? art * 0.3 : art * 0.74
    return {
      viewBox: `0 0 ${W} ${H}`,
      figure: (rings ? `<g transform="translate(${cx} ${cy}) scale(${art / 200})" fill="none" stroke="${DUST}" stroke-width="${180 / art}">${rings.map(d => `<path d="${d}"/>`).join('')}</g>` : '') +
        `<g transform="translate(${cx - side / 2} ${cy - side / 2}) scale(${side / 24})" fill="none" stroke="${INK}" stroke-width="${rings ? 1.5 : 1.1}" stroke-linecap="round" stroke-linejoin="round">${figure}</g>`,
      letters: set.rows.map((r, i) => row(r, cx, y + art + 20 + set.size * (0.86 + i * 1.12), set.size)).join(''),
    }
  }
  const bar = 64, head = (H * law.HEAD_PCT) / 100
  return deck(c).map(s => s.story
    ? scene(s.word, facts.marks[s.mark], bar, floor - bar, s.first && rosette(c.ID))
    : scene(s.word, s.face ? die(s.face) : facts.marks[s.mark], bar, head - bar))
}

/** The order of the slides, and which of them belongs to which screen. */
export function deck(c) {
  return c.SCREEN_IDS.flatMap((screen, i) => {
    if (c.SCREEN_KINDS[i] === 'story') return c.SLIDE_WORDS.map((word, k) => ({ screen, word, mark: k ? c.SLIDE_MARKS[k] : c.MARK, story: true, first: !k }))
    const one = { screen, word: c.SCREEN_WORDS[i], mark: c.SCREEN_MARKS[i] }
    if (c.SCREEN_KINDS[i] === 'objects' && c.FILTER_MARKS?.length)
      return [
        { ...one, group: 'all' },
        ...c.FILTER_MARKS.map((mark, k) => ({ screen, group: ['tours', 'events', 'quests', 'estates'][k], word: c.FILTER_LABELS[k + 1], mark })),
      ]
    if (c.SCREEN_KINDS[i] !== 'board') return [one]
    return [one, ...Array.from({ length: c.FACES }, (_, k) => ({ screen, word: '', face: k + 1 }))]
  })
}

const PIPS = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] }
const die = n => `<rect x="2.500" y="2.500" width="19" height="19" rx="4"/>${PIPS[n].map(([x, y]) => `<circle cx="${7 + x * 5}" cy="${7 + y * 5}" r="1.1" fill="${INK}"/>`).join('')}`

/** The engraving of one client, woven from the name: the kit's guilloche. Threes all the way. */
function rosette(name) {
  let h = 1779033703 ^ name.length
  for (const ch of name) { h = Math.imul(h ^ ch.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19) }
  const next = () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const petals = 9 + 3 * Math.floor(next() * 4), weave = 3 + 3 * Math.floor(next() * 2), depth = 0.045 + next() * 0.03, turn = next() * Math.PI
  return Array.from({ length: 7 }, (_, k) => {
    const t = k / 6
    return 'M' + Array.from({ length: 240 }, (_, i) => {
      const a = (i / 240) * Math.PI * 2
      const r = (63 + 27 * t) * (1 + depth * Math.cos(petals * a + turn + t * Math.PI * 2) + 0.018 * Math.cos(weave * a - turn * 2 + t * Math.PI))
      return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`
    }).join('L') + 'Z'
  })
}
