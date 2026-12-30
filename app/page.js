/**
 * THE PAGE AS TEXT. One pure function draws every screen of every client, at build time and again when the
 * language changes, so the words are in the file before a script runs and without a single particle.
 */
export const OWN = {
  en: { next: 'Next', lang: 'Русский', pick: 'Choose', sent: 'Sent', kept: 'The request is ready', edit: 'Change it',
    nobody: 'This is a preview: nobody has received it. The receiver is not connected yet.', refused: 'It was not delivered. Try once more.',
    door: 'At the door', square: 'Square', threw: 'You threw', snake: 'A snake leads down', arrow: 'An arrow leads up',
    stay: 'The move is skipped', won: 'The way is complete', burn: 'The third six: back to where the run began',
    bad: { object: 'Choose one', choice: 'Choose one', text: 'Write a few words, up to 400 letters', date: 'From today, within two years', contact: 'A phone of 7 to 15 digits, or @name' } },
  ru: { next: 'Дальше', lang: 'English', pick: 'Выбрать', sent: 'Отправлено', kept: 'Заявка готова', edit: 'Изменить',
    nobody: 'Это предпросмотр: заявку никто не получил. Получатель ещё не подключён.', refused: 'Не доставлено. Попробуйте ещё раз.',
    door: 'У входа', square: 'Клетка', threw: 'Выпало', snake: 'Змея ведёт вниз', arrow: 'Стрела ведёт вверх',
    stay: 'Ход пропущен', won: 'Путь пройден', burn: 'Третья шестёрка: назад, туда, где всё началось',
    bad: { object: 'Выберите одно', choice: 'Выберите одно', text: 'Напишите пару слов, до 400 букв', date: 'С сегодняшнего дня, в пределах двух лет', contact: 'Телефон от 7 до 15 цифр или @имя' } },
}

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

export function page(c, law, facts, lang) {
  const t = s => esc(lang === 'ru' ? (facts.ru[s] ?? s) : s)
  const own = OWN[lang]
  const icon = name => `<svg class="mark" viewBox="0 0 24 24" aria-hidden="true">${facts.marks[name]}</svg>`
  const head = i => `<header class="head"><h1>${t(c.SCREEN_WORDS[i])}</h1><p class="lead">${t(c.SCREEN_LINES[i])}</p></header>`

  const grouped = () => Array.isArray(c.OBJ_GROUPS)
  const filterBar = () => grouped()
    ? `<div class="filters" role="group" aria-label="${t('Filter')}">${['all', 'tours', 'events', 'quests'].map((g, n) => `<button type="button" class="kit-chip" data-filter="${g}" aria-pressed="${g === 'all'}">${t(c.FILTER_LABELS[n])}</button>`).join('')}</div>`
    : ''
  const filterScript = () => grouped()
    ? `<script>(() => { const apply = f => document.querySelectorAll('.objects li').forEach(li => { li.style.display = (f === 'all' || li.dataset.group === f) ? '' : 'none' }); const mark = f => document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === f))); document.addEventListener('click', e => { const b = e.target.closest('[data-filter]'); if (!b) return; if (b.dataset.goto) { const t = document.querySelector('.tabs [data-go="' + b.dataset.goto + '"]'); if (t) t.click(); } const f = b.dataset.filter; apply(f); mark(f); setTimeout(() => apply(f), 30); }); apply('all'); })();</script>`
    : ''
  const tabs = grouped()
    ? [0, 1, 1, 2].map((si, i) => {
        const f = i === 1 ? 'tours' : i === 2 ? 'events' : ''
        const label = i === 2 ? t(c.FILTER_LABELS[2]) : t(c.SCREEN_TABS[si])
        const mark = i === 2 ? 'mic' : c.SCREEN_MARKS[si]
        const attrs = ` data-go="${c.SCREEN_IDS[si]}"`
        return `<button type="button" class="tab"${attrs}` + (f ? ` data-filter="${f}"` : '') + `${i ? '' : ' aria-current="page"'}>${icon(mark)}<span>${label}</span></button>`
      }).join('')
    : c.SCREEN_IDS.map((id, i) => `<button type="button" class="tab" data-go="${id}"${i ? '' : ' aria-current="page"'}>${icon(c.SCREEN_MARKS[i])}<span>${t(c.SCREEN_TABS[i])}</span></button>`).join('')
  const draw = {
    story: () => `<div class="track" style="--slides:${c.SLIDE_WORDS.length};--step:${law.STORY_TRACK_PCT}"><div class="stage">
<h1>${esc(c.NAME)}</h1>
<div class="slides">${c.SLIDE_WORDS.map((w, i) => `<article><h2>${t(w)}</h2><p>${t(c.SLIDE_LINES[i])}</p></article>`).join('')}</div>
<button type="button" class="kit-primary wide" data-go="${c.SCREEN_IDS[1]}">${t(c.SCREEN_TABS[1])}</button></div></div>`,
    objects: i => `${head(i)}${filterBar()}<ul class="objects">${c.OBJ_IDS.map((id, k) => `<li data-group="${grouped() ? c.OBJ_GROUPS[k] : 'all'}"><button type="button" class="kit-choice object" data-pick="${id}">
${icon(c.OBJ_MARKS[k])}<span><b>${t(c.OBJ_NAMES[k])}</b><small>${t(c.OBJ_NOTES[k])}</small></span></button></li>`).join('')}</ul>`,
    form: i => `${head(i)}<form novalidate>${c.FIELD_IDS.map((id, k) => field(id, k)).join('')}
<button type="submit" class="kit-primary wide">${t(c.SEND)}</button></form><section class="done" hidden tabindex="-1" aria-live="polite"></section>`,
    board: i => `${head(i)}<div class="play"><p class="told" role="status"></p>
<button type="button" class="kit-primary wide" data-roll>${t(c.ROLL)}</button></div>${board()}`,
  }
  function field(id, k) {
    const kind = c.FIELD_KINDS[k]
    const name = `<span id="q-${id}" class="ask">${t(c.FIELD_ASKS[k])}${c.FIELD_NEEDED[k] ? '<i aria-hidden="true"> *</i>' : ''}</span>`
    const plain = `id="f-${id}" name="${id}" class="kit-field" aria-labelledby="q-${id}" aria-describedby="e-${id}" placeholder="${t(c.FIELD_HINTS[k])}"`
    const chips = (values, names) => `<div class="chips" role="group" aria-labelledby="q-${id}">${values.map((v, n) => `<button type="button" class="kit-chip" aria-pressed="false" data-field="${id}" data-value="${esc(v)}">${t(names[n])}</button>`).join('')}</div>`
    const body = {
      object: () => chips(c.OBJ_IDS, c.OBJ_NAMES),
      choice: () => chips(c.FIELD_PICKS[k].split('|'), c.FIELD_PICKS[k].split('|')),
      text: () => `<textarea ${plain} rows="3" maxlength="${law.TEXT_MAX}"></textarea>`,
      date: () => `<input ${plain} type="date">`,
      contact: () => `<input ${plain} type="text" autocomplete="tel" autocapitalize="none">`,
    }[kind]()
    return `<div class="field" data-id="${id}">${name}${body}<p class="wrong" id="e-${id}" hidden>${own.bad[kind]}</p></div>`
  }
  function board() {
    const at = {}
    let cells = ''
    for (let r = 0; r < c.ROWS; r++)
      for (let k = 0; k < c.COLUMNS; k++) {
        const n = c.square(r, k)
        at[n] = [k * 10 + 5, r * 10 + 5]
        cells += `<li data-square="${n}" title="${n}. ${t(c.PLAN_NAMES[n - 1])}">${n}</li>`
      }
    const ways = Object.keys(at).map(n => {
      const down = c.snakeTo(+n), up = c.arrowTo(+n), to = down || up
      if (!to) return ''
      const [x, y] = at[n], [X, Y] = at[to], long = Math.hypot(X - x, Y - y) || 1
      const px = -(Y - y) / long, py = (X - x) / long
      if (up) return `<path class="arrow" marker-end="url(#tip)" d="M${x} ${y}L${X - ((X - x) / long) * 2} ${Y - ((Y - y) / long) * 2}"/>`
      const bend = s => `${(x + (X - x) * s + px * 4 * (s < 0.5 ? 1 : -1)).toFixed(1)} ${(y + (Y - y) * s + py * 4 * (s < 0.5 ? 1 : -1)).toFixed(1)}`
      return `<path class="snake" d="M${x} ${y}C${bend(0.25)} ${bend(0.75)} ${X} ${Y}"/><circle class="snake-head" cx="${x}" cy="${y}" r="1.1"/>`
    }).join('')
    return `<div class="board" style="--columns:${c.COLUMNS}"><ol aria-hidden="true">${cells}</ol>
<svg viewBox="0 0 ${c.COLUMNS * 10} ${c.ROWS * 10}" aria-hidden="true"><defs><marker id="tip" viewBox="0 0 6 6" refX="4" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L6 3L0 6"/></marker></defs>${ways}</svg></div>`
  }

  return `<div class="plate" aria-hidden="true"><svg class="nn-dust" viewBox="0 0 100 100"></svg></div>
<div class="bar"><b>${esc(c.NAME)}</b><button type="button" class="kit-quiet" data-lang>${own.lang}</button></div>
<main>${c.SCREEN_IDS.map((id, i) => `<section id="${id}" class="screen screen--${c.SCREEN_KINDS[i]}"${i ? ' hidden' : ''}>${draw[c.SCREEN_KINDS[i]](i)}</section>`).join('')}</main>
<nav class="tabs" aria-label="${esc(c.NAME)}">${tabs}</nav>${filterScript()}`
}
