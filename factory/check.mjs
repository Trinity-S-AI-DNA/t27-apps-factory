/**
 * CAN IT BE BUILT? Reads a client's declaration and names everything that is missing or contradicts itself.
 * An empty list means yes. The limits are the functions of specs/factory.t27.
 */
const SAY = /^(NAME|SCREEN_(TABS|WORDS|LINES)|SLIDE_(WORDS|LINES)|OBJ_(NAMES|NOTES)|FIELD_(ASKS|HINTS)|FILTER_(LABELS|LINES)|SEND|ROLL|AGAIN|PLAN_NAMES|Invite a friend|Scan the QR code to share the app|Start onboarding|Back|Next|Done)$/

/** Every text a person can read, in English. The client's own name is not translated. */
export function texts(c) {
  const out = []
  for (const [name, value] of Object.entries(c))
    if (SAY.test(name) && name !== 'NAME') out.push(...[value].flat())
  for (const picks of c.FIELD_PICKS ?? []) out.push(...picks.split('|'))
  return [...new Set(out.filter(Boolean))]
}

export function check(c, law, words, marks, tests) {
  const bad = []
  const need = (ok, say) => ok || bad.push(say)
  const group = (prefix, names) => {
    const first = c[`${prefix}_IDS`] ?? c[`${prefix}_WORDS`]
    if (!first) return bad.push(`${prefix}: nothing is declared`) && 0
    for (const n of names) {
      const row = c[`${prefix}_${n}`]
      need(row?.length === first.length, `${prefix}_${n} has ${row?.length ?? 'no'} rows, ${first.length} are needed`)
    }
    need(new Set(first).size === first.length, `${prefix}: one name is used twice`)
    return first.length
  }
  const mark = name => need(marks[name], `there is no mark "${name}" in the kit`)

  need(c.KIND === 'app' && /^[a-z][a-z0-9-]*$/.test(c.ID ?? ''), 'KIND is "app" and ID is a short name')
  need(law.complete(c.NEVER?.length ?? 0, tests), 'a client names what must never be said and brings three tests')
  const screens = group('SCREEN', ['KINDS', 'TABS', 'WORDS', 'LINES', 'MARKS'])
  need(law.screensOk(screens), `${screens} screens: two to five are allowed`)
  const kinds = c.SCREEN_KINDS ?? []
  for (const k of kinds) need(law.SCREEN_KINDS.includes(k), `there is no screen of the kind "${k}"`)
  need(kinds[0] === 'story', 'the first screen is the story')
  need(new Set(kinds).size === kinds.length, 'one screen of a kind')
  ;[c.MARK, ...(c.SCREEN_MARKS ?? [])].forEach(mark)
  for (const t of c.SCREEN_TABS ?? []) need(t.length <= law.TAB_MAX, `the tab "${t}" is too long`)

  need(law.slidesOk(group('SLIDE', ['LINES', 'MARKS'])), 'the story has two to seven slides')
  for (const w of [...(c.SLIDE_WORDS ?? []), ...(c.SCREEN_WORDS ?? []).slice(1)])
    for (const said of [w, words[w] ?? w]) need(law.wordOk([...said].length), `"${said}" is too long or empty for particles`)
  ;(c.SLIDE_MARKS ?? []).forEach(mark)

  if (kinds.includes('objects')) {
    need(group('OBJ', ['NAMES', 'NOTES', 'MARKS']) <= law.OBJECTS_MAX, 'too many objects for one screen')
    ;(c.OBJ_MARKS ?? []).forEach(mark)
    need(c.SCREEN_KINDS[c.SCREEN_IDS.indexOf(c.OBJ_OPENS)] === 'form', 'an object opens a form: OBJ_OPENS')
    need(c.FIELD_KINDS?.[c.FIELD_IDS?.indexOf(c.OBJ_FIELD)] === 'object', 'an object fills a field: OBJ_FIELD')
  }
  if (kinds.includes('form')) {
    need(group('FIELD', ['KINDS', 'ASKS', 'HINTS', 'NEEDED', 'PICKS', 'IF']) <= law.FIELDS_MAX, 'too many questions')
    need(c.SEND, 'the button of the form has no words: SEND')
    ;(c.FIELD_KINDS ?? []).forEach((k, i) => {
      const id = c.FIELD_IDS[i]
      need(law.FIELD_KINDS.includes(k), `there is no field of the kind "${k}"`)
      need(k !== 'choice' || c.FIELD_PICKS[i].split('|').length > 1, `${id}: a choice needs two answers`)
      if (!c.FIELD_IF[i]) return
      const [other, answers] = c.FIELD_IF[i].split('=')
      const at = c.FIELD_IDS.indexOf(other)
      need(at >= 0 && at < i, `${id} depends on "${other}", which does not stand before it`)
      const can = c.FIELD_KINDS[at] === 'object' ? c.OBJ_IDS : (c.FIELD_PICKS[at] ?? '').split('|')
      for (const a of (answers ?? '').split('|')) need(can?.includes(a), `${id} waits for the answer "${a}", which nobody can give`)
    })
    need(c.FIELD_IDS?.some((_, i) => c.FIELD_KINDS[i] === 'contact' && c.FIELD_NEEDED[i] && !c.FIELD_IF[i]), 'a request must ask how to answer')
  }
  if (kinds.includes('board')) {
    for (const f of ['square', 'snakeTo', 'arrowTo', 'landsOn', 'waitsAfter', 'sixesAfter', 'beganAfter'])
      need(typeof c[f] === 'function', `the board needs the client's own function ${f}`)
    need(c.PLAN_NAMES?.length === c.PLANS && c.ROWS * c.COLUMNS === c.PLANS, 'every square of the board has a name')
    need(c.ROLL && c.AGAIN, 'the buttons of the board have no words: ROLL, AGAIN')
  }
  for (const t of texts(c)) {
    need(words[t], `no Russian for "${t}"`)
    for (const said of [t, words[t] ?? ''])
      for (const no of c.NEVER ?? []) need(!said.toLowerCase().includes(no.toLowerCase()), `"${said}" says "${no}", which is forbidden`)
  }
  return bad
}
