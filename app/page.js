/**
 * THE PAGE AS TEXT. One pure function draws every screen of every client, at build time and again when the
 * language changes, so the words are in the file before a script runs and without a single particle.
 * Supports screen kinds: story, objects, form, board, media.
 * `cms` (optional) holds runtime media data fetched from /cms/<app>: about, events, quests, tours, partners.
 * `ctx` (optional) holds runtime UI state: { mediaSelected: {kind, id} | null }.
 */
/** T27 UI Kit Boot / Logo loader (uikit story logo-loader, scripts/boot-shell.ts): matte black cosmos + 27-petal mark only. */
export const bootShell = () => `<div id="boot" role="status" aria-label="Loading"><svg class="boot-mark" viewBox="170 270 740 640" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M538.466 769.578L458.848 629.743L425.704 688.023L538.466 886.309V769.578Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M457.723 627.858L380.347 490.989H313.815L424.721 686.202L457.723 627.858Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M299.81 350.788L378.523 489.227L312.661 489.256L201.779 293.065L299.81 350.788Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M202.892 291.274L300.869 348.307H457.501L425.65 291.235L202.892 291.274Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M427.819 291.227L460.585 347.947L617.569 348.387L650.718 291.213L427.819 291.227Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M777.78 348.537L620.376 348.468L653.044 291.602L874.644 291.7L777.78 348.537Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M776.895 351.262L698.825 489.055L766.09 489.084L877.518 292.31L776.895 351.262Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M620.297 626.708L654.12 686.16L765.169 490.923L697.437 490.999L620.297 626.708Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M540.282 768.82L619.176 628.476L653.008 688.35L540.282 886.812V768.82Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M538.972 660.787L490.276 575.099L460.675 627.502L538.972 765.315V660.787Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M489.332 573.259L442.725 491.316H383.516L459.49 625.524L489.332 573.259Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M441.618 489.378L393.677 405.165L304.808 353.367L382.431 489.941L441.618 489.378Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M307.161 351.629L394.542 403.424L489.899 403.42L459.886 351.038L307.161 351.629Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M492.3 403.364L587.124 403.333L616.815 351.147H462.427L492.3 403.364Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M589.42 403.349L685.222 403.251L773.512 351.273H619.132L589.42 403.349Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M686.04 404.995L638.003 489.466L696.776 489.326L774.189 353.906L686.04 404.995Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M590.42 573.256L619.665 624.957L695.686 491.302L636.961 491.237L590.42 573.256Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M541.278 660.602L589.235 575.123L618.628 626.881L541.278 762.9V660.602Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M537.79 554.661L519.38 522.383L490.495 573.515L537.79 656.408V554.661Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M489.244 571.798L518.452 520.262L502.19 491.578L443.919 491.552L489.244 571.798Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M483.17 458.226L500.958 489.675L442.847 489.701L395.994 407.19L483.17 458.226Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M483.857 456.575L519.023 456.559L490.094 405.645L396.938 405.687L483.857 456.575Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M492.013 405.68L521.023 456.52H555.566L584.701 405.68H492.013Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M593.712 456.654L557.864 456.638L586.943 405.688L680.601 405.729L593.712 456.654Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M594.12 458.467L576.539 489.693L634.678 489.719L681.479 407.24L594.12 458.467Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M588.207 571.732L559.129 520.298L575.381 491.542L633.7 491.516L588.207 571.732Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M540.127 554.554L558.028 522.342L586.773 573.563L540.127 656.074V554.554Z" fill="currentColor"/></svg></div>`

export const OWN = {
  en: { next: 'Next', lang: 'Русский', pick: 'Choose', sent: 'Sent', kept: 'The request is ready', edit: 'Change it',
    nobody: 'This is a preview: nobody has received it. The receiver is not connected yet.', refused: 'It was not delivered. Try once more.',
    door: 'At the door', square: 'Square', threw: 'You threw', snake: 'A snake leads down', arrow: 'An arrow leads up',
    stay: 'The move is skipped', won: 'The way is complete', burn: 'The third six: back to where the run began',
    share: 'Share', shareTg: 'Telegram', shareWa: 'WhatsApp', shareIg: 'Instagram', copy: 'Copy link', save: 'Save poster',
    book: 'Book now', back: 'Back', events: 'Events', quests: 'Quests', tours: 'Tours', partners: 'Partners',
    about: 'About agency', upcoming: 'Upcoming events', secret: 'Secret events', gallery: 'Gallery', video: 'Video',
    realty: 'Real estate', presentation: 'Presentation', enquire: 'Send a request',
    invite: 'Invite a friend', scanQr: 'Scan the QR code to share the app', startOnboarding: 'Start onboarding',
    bookNow: 'Book now', details: 'Details', conditions: 'Conditions', date: 'Date', noEvents: 'No events yet',
    comingSoon: 'Coming soon', open: 'Open', managers: 'Event managers', managerRole: 'Event manager',
    hintTg: 'Telegram will open with a ready message. The link shows a preview: cover, title and short description. It opens this item in the app.',
    hintWa: 'WhatsApp will open with a ready message. The link shows a preview: cover, title and short description. It opens this item in the app.',
    hintIg: 'Instagram does not take a link preview from the browser. We will save the poster with the cover and copy the text with the link. Paste them into your post or story.',
    hintIgDone: 'Poster saved. Text with the link copied. Open Instagram and publish the post or story.',
    copied: 'Link and text copied.', posterSaved: 'Poster saved.', swipe: 'Swipe photos',
    bad: { object: 'Choose one', choice: 'Choose one', text: 'Write a few words, up to 400 letters', date: 'From today, within two years', contact: 'A phone of 7 to 15 digits, or @name' } },
  ru: { next: 'Дальше', lang: 'English', pick: 'Выбрать', sent: 'Отправлено', kept: 'Заявка готова', edit: 'Изменить',
    nobody: 'Это предпросмотр: заявку никто не получил. Получатель ещё не подключён.', refused: 'Не доставлено. Попробуйте ещё раз.',
    door: 'У входа', square: 'Клетка', threw: 'Выпало', snake: 'Змея ведёт вниз', arrow: 'Стрела ведёт вверх',
    stay: 'Ход пропущен', won: 'Путь пройден', burn: 'Третья шестёрка: назад, туда, где всё началось.',
    share: 'Поделиться', shareTg: 'Telegram', shareWa: 'WhatsApp', shareIg: 'Instagram', copy: 'Скопировать ссылку', save: 'Сохранить афишу',
    book: 'Забронировать', back: 'Назад', events: 'Мероприятия', quests: 'Квесты', tours: 'Туры', partners: 'Партнёры',
    about: 'Об агентстве', upcoming: 'Ближайшие мероприятия', secret: 'Секретные мероприятия', gallery: 'Галерея', video: 'Видео',
    realty: 'Недвижимость', presentation: 'Смотреть презентацию', enquire: 'Оставить заявку',
    invite: 'Пригласить друга', scanQr: 'Отсканируйте QR-код, чтобы поделиться приложением', startOnboarding: 'Начать онбординг',
    bookNow: 'Бронировать', details: 'Подробности', conditions: 'Условия', date: 'Дата', noEvents: 'Мероприятий пока нет',
    comingSoon: 'Скоро', open: 'Открыть', managers: 'Менеджеры событий', managerRole: 'Менеджер событий',
    hintTg: 'Откроется Telegram с готовым сообщением. По ссылке будет превью: обложка, название и краткое описание. Ссылка открывает этот материал в приложении.',
    hintWa: 'Откроется WhatsApp с готовым сообщением. По ссылке будет превью: обложка, название и краткое описание. Ссылка открывает этот материал в приложении.',
    hintIg: 'Instagram не принимает превью ссылки из браузера. Мы сохраним афишу с обложкой и скопируем текст со ссылкой. Вставьте их в пост или сторис.',
    hintIgDone: 'Афиша сохранена. Текст со ссылкой скопирован. Откройте Instagram и опубликуйте пост или сторис.',
    copied: 'Текст и ссылка скопированы.', posterSaved: 'Афиша сохранена.', swipe: 'Листайте фото',
    bad: { object: 'Выберите одно', choice: 'Выберите одно', text: 'Напишите пару слов, до 400 букв', date: 'С сегодняшнего дня, в пределах двух лет', contact: 'Телефон от 7 до 15 цифр или @имя' } },
  he: { next: 'הבא', lang: 'עברית', pick: 'בחר', sent: 'נשלח', kept: 'הבקשה מוכנה', edit: 'שינוי',
    nobody: 'זוהי תצוגה מקדימה: הבקשה לא התקבלה. הנמען עוד לא חובר.', refused: 'לא נשלח. נסו שוב.',
    door: 'בכניסה', square: 'משבצת', threw: 'הוטל', snake: 'נחש מוביל למטה', arrow: 'חץ מוביל למעלה',
    stay: 'דילוג על התור', won: 'הדרך הושלמה', burn: 'שלושה שישי: חזרה להתחלה.',
    share: 'שיתוף', shareTg: 'Telegram', shareWa: 'WhatsApp', shareIg: 'Instagram', copy: 'העתקת קישור', save: 'שמירת כרזה',
    book: 'הזמנה', back: 'חזרה', events: 'אירועים', quests: 'משימות', tours: 'טיולים', partners: 'שותפים',
    about: 'אודות', upcoming: 'אירועים קרובים', secret: 'אירועים סודיים', gallery: 'גלריה', video: 'וידאו',
    bookNow: 'להזמין', details: 'פרטים', conditions: 'תנאים', date: 'תאריך', noEvents: 'אין אירועים עדיין',
    comingSoon: 'בקרוב', open: 'פתיחה', managers: 'מנהלי אירועים', managerRole: 'מנהל אירועים',
    hintTg: 'Telegram יפתח עם הודעה מוכנה.', hintWa: 'WhatsApp יפתח עם הודעה מוכנה.', hintIg: 'Instagram לא מקבל תצוגה מקדימה.',
    hintIgDone: 'הכרזה נשמרה.', copied: 'הקישור הועתק.', posterSaved: 'הכרזה נשמרה.', swipe: 'גללו תמונות',
    bad: { object: 'בחרו אחד', choice: 'בחרו אחד', text: 'כתבו כמה מילים', date: 'מהיום, עד שנתיים', contact: 'טלפון או @שם' },
    realty: 'נדל\"ן', presentation: 'מצגת', enquire: 'שליחת בקשה', invite: 'הזמנת חבר', scanQr: 'סריקת QR לשיתוף האפליקציה', startOnboarding: 'התחלת היכרות' },
}

export const ownWord = (lang, key) => (OWN[lang] && OWN[lang][key]) ?? OWN.en[key]

export const esc = s => String(s).replace(/[&<>\"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

const fmtDate = (iso, lang) => {
  if (!iso) return ''
  try { return new Date(iso).toLocaleDateString(lang, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }) } catch { return iso }
}
const isPast = iso => !iso || new Date(iso) < new Date(new Date().setHours(0, 0, 0, 0))

export function page(c, law, facts, lang, cms, ctx) {
  const t = s => esc(lang === 'en' ? s : (facts[lang]?.[s] ?? facts.en?.[s] ?? s))
  const own = new Proxy(OWN.en, { get: (_, key) => ownWord(lang, key) })
  const icon = name => `<svg class="mark" viewBox="0 0 24 24" aria-hidden="true">${facts.marks[name]}</svg>`
  const head = i => `<header class="head"><h1>${t(c.SCREEN_WORDS[i])}</h1><p class="lead">${t(c.SCREEN_LINES[i])}</p></header>`

  const grouped = () => Array.isArray(c.OBJ_GROUPS)
  const filterBar = () => grouped()
    ? `<div class="filters" role="group" aria-label="${t('Filter')}">${['all', 'tours', 'events', 'quests', 'estates'].map((g, n) => `<button type="button" class="kit-chip" data-filter="${g}" aria-pressed="${g === 'all'}">${t(c.FILTER_LABELS[n])}</button>`).join('')}</div>`
    : ''
  // Filtering is handled in app.js so the URL stays in sync and tabs share one logic.
  const filterScript = () => ''
  const infoScreens = c.SCREEN_KINDS.map((k, n) => (k === 'info' ? n : -1)).filter(n => n >= 0)
  const tabDefs = grouped()
    ? [[0, ''], [1, 'tours'], [1, 'events'], [1, 'quests'], [1, 'estates'], [2, ''], ...infoScreens.map(n => [n, ''])]
    : c.SCREEN_IDS.map((_, n) => [n, ''])
  const tabLabel = (si, f) => (f === 'events' ? c.FILTER_LABELS[2] : f === 'quests' ? c.FILTER_LABELS[3] : f === 'estates' ? c.FILTER_LABELS[4] : c.SCREEN_TABS[si])
  const tabMark = (si, f) => (f === 'events' ? 'mic' : f === 'quests' ? 'sparkles' : f === 'tours' ? c.SCREEN_MARKS[1] : f === 'estates' ? (c.FILTER_MARKS?.[3] ?? c.SCREEN_MARKS[si]) : c.SCREEN_MARKS[si])
  const tabs = tabDefs.map(([si, f], i) => `<button type="button" class="tab" data-go="${c.SCREEN_IDS[si]}"` + (f ? ` data-filter="${f}"` : '') + `${i ? '' : ' aria-current="page"'}>${icon(tabMark(si, f))}<span>${t(tabLabel(si, f))}</span></button>`).join('')

  // ---------- CMS media ----------
  const events = (cms && cms.events) || []
  const quests = (cms && cms.quests) || []
  const tours = (cms && cms.tours) || []
  const partners = (cms && cms.partners) || []
  const estates = (cms && cms.estates) || []
  const managers = (cms && cms.managers) || []
  const about = (cms && cms.about) || {}
  const now = new Date(); now.setHours(0, 0, 0, 0)
  const future = events.filter(e => !isPast(e.date)).sort((a, b) => new Date(a.date) - new Date(b.date))
  const upcoming = future.filter(e => !e.is_secret).slice(0, 3)
  const secretEvents = future.filter(e => e.is_secret)

  const kindLabel = (kind) => kind === 'estate' ? own.realty : t(kind === 'event' ? 'events' : kind === 'quest' ? 'quests' : kind === 'tour' ? 'tours' : 'partners')
  const coverOf = (item, kind) => item.cover || ''

  const managerCard = (m) => `<li class="team-card kit-card"><div class="team-ava" aria-hidden="true">${esc((m.title || '?').trim().slice(0, 1).toUpperCase())}</div><div class="team-info"><b>${esc(m.title)}</b><span>${esc(m.role || own.managerRole)}</span>${m.description ? `<p>${esc(m.description)}</p>` : ''}</div></li>`

  const mediaCard = (item, kind) => {
    const cover = coverOf(item, kind)
    const meta = [`<span class="media-kind">${kindLabel(kind)}</span>`]
    if (kind === 'event') {
      meta.push(item.is_secret ? `<span class="media-secret">${own.secret}</span>` : `<span class="media-date">${fmtDate(item.date, lang)}</span>`)
    }
    return `<li class="media-card" data-${kind}="${esc(item.id)}">
      <div class="media-cover" style="background-image:url(${esc(cover)})"></div>
      <div class="media-body">
        <div class="media-meta">${meta.join('')}</div>
        <h3 class="media-title">${esc(item.title)}</h3>
        <p class="media-desc">${esc(item.description)}</p>
      </div>
      <button type="button" class="kit-primary wide media-open" data-${kind}="${esc(item.id)}">${own.open}</button>
    </li>`
  }

  const mediaGallery = (item) => {
    const gal = (item.gallery && item.gallery.length) ? item.gallery : (item.cover ? [item.cover] : [])
    const hasVideo = !!item.video
    if (!gal.length && !hasVideo) return ''
    const slides = gal.map((u, i) => `<div class="gal-slide" data-src="${esc(u)}" data-idx="${i}" style="background-image:url(${esc(u)})"><span class="gal-count">${i + 1} / ${gal.length}</span></div>`).join('')
    const vid = hasVideo ? `<div class="gal-slide gal-video" data-video="${esc(item.video)}"><div class="gal-video-bg" style="background-image:url(${esc(item.cover || gal[0] || '')})"></div><button type="button" class="gal-play" aria-label="${own.video}"><span class="gal-play-icon"></span><span>${own.video}</span></button></div>` : ''
    return `<div class="media-gal"><div class="gal-slides">${slides}${vid}</div>${(gal.length + (hasVideo ? 1 : 0)) > 1 ? `<div class="gal-hint">${own.swipe}</div>` : ''}</div>`
  }

  const mediaDetail = (item, kind) => {
    const cover = coverOf(item, kind)
    const hasGal = item.gallery && item.gallery.length
    const hasVideo = !!item.video
    return `<section class="media-detail" aria-label="${esc(item.title)}">
      <button type="button" class="media-close" data-media-back>${own.back}</button>
      <div class="detail-cover" style="background-image:url(${esc(cover)})"></div>
      <div class="detail-body">
        <div class="detail-head">
          <div class="detail-meta"><span class="detail-kind">${kindLabel(kind)}</span>${kind === 'event' ? `<span class="detail-date">${own.date}: ${fmtDate(item.date, lang)}</span>` : ''}${kind === 'event' ? `<span class="detail-cond">${own.conditions}: ${esc(item.conditions || '')}</span>` : ''}${kind === 'estate' && item.price ? `<span class="detail-price">${esc(item.price)}</span>` : ''}${kind === 'estate' && item.specs ? `<span class="detail-cond">${esc(item.specs)}</span>` : ''}${kind === 'estate' && item.status ? `<span class="detail-date">${esc(item.status)}</span>` : ''}</div>
          <h1 class="detail-title">${esc(item.title)}</h1>
        </div>
        <p class="detail-desc">${esc(item.description)}</p>
        ${(hasGal || hasVideo) ? mediaGallery(item) : ''}
        <div class="detail-actions">
          ${kind === 'partner' && item.link ? `<a href="${esc(item.link)}" target="_blank" rel="noopener" class="kit-primary wide">${item.button || own.open}</a>` : ''}
          ${kind === 'estate' && item.link ? `<a href="${esc(item.link)}" target="_blank" rel="noopener" class="kit-primary wide">${item.button || own.presentation}</a>` : ''}
          ${(kind === 'event' || kind === 'quest' || kind === 'tour' || kind === 'estate') ? `<button type="button" class="kit-primary wide media-book" data-${kind}="${esc(item.id)}">${kind === 'estate' ? own.enquire : own.bookNow}</button>` : ''}
          <button type="button" class="kit-quiet wide media-share" data-share="${kind}:${esc(item.id)}">${own.share}</button>
        </div>
      </div>
    </section>`
  }

  // ---------- Draw ----------
  const draw = {
    story: () => {
      const evCard = (e, secret) => `<article class="home-event${secret ? ' home-event--secret' : ''}" data-event="${esc(e.id)}" role="button" tabindex="0">
        <div class="home-event-cover" style="background-image:url(${esc(coverOf(e, 'event'))})"><span class="feature-badge${secret ? ' feature-badge--secret' : ''}">${secret ? own.secret : fmtDate(e.date, lang)}</span></div>
        <div class="home-event-body"><h3>${esc(e.title)}</h3><p>${secret ? esc(e.description).slice(0, 96) + '…' : esc(e.description)}</p><span class="home-event-more">${own.details} →</span></div>
      </article>`
      const partnerCard = (p) => `<article class="home-partner" data-partner="${esc(p.id)}">
        <div class="home-partner-cover" style="background-image:url(${esc(p.cover || '')})"></div>
        <div class="home-partner-body"><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p>${p.link ? `<a class="kit-primary wide" href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.button || own.open)}</a>` : ''}</div>
      </article>`
      return `<div class="track" style="--slides:${c.SLIDE_WORDS.length};--step:${law.STORY_TRACK_PCT}"><div class="stage">\n<h1>${esc(c.NAME)}</h1>\n<div class="slides">${c.SLIDE_WORDS.map((w, i) => `<article><h2>${t(w)}</h2><p>${t(c.SLIDE_LINES[i])}</p></article>`).join('')}</div></div></div>
<div class="home-sheet">
${quests.length ? `<div class="home-block"><h2>${own.quests}</h2><div class="home-list">${quests.map(q => `<article class="home-card" data-quest="${esc(q.id)}"><div class="home-cover" style="background-image:url(${esc(q.cover || '')})"><div class="home-media">${(q.gallery && q.gallery.length > 1) ? `<span>${own.gallery} · ${q.gallery.length}</span>` : ''}${q.video ? `<span>▶ ${own.video}</span>` : ''}</div></div><div class="home-info"><h3 class="home-title">${esc(q.title)}</h3><div class="home-desc">${esc(q.description)}</div></div></article>`).join('')}</div></div>` : ''}
${upcoming.length ? `<div class="home-block"><h2>${own.upcoming}</h2><div class="home-events">${upcoming.map(e => evCard(e, false)).join('')}</div></div>` : ''}
${secretEvents.length ? `<div class="home-block"><h2>${own.secret}</h2><div class="home-events">${secretEvents.map(e => evCard(e, true)).join('')}</div></div>` : ''}
${partners.length ? `<div class="home-block"><h2>${own.partners}</h2><div class="home-partners">${partners.map(partnerCard).join('')}</div></div>` : ''}
${managers.length ? `<div class="home-block"><h2>${own.managers}</h2><ul class="team-grid">${managers.map(managerCard).join('')}</ul></div>` : ''}
${aboutBlock}
<button type="button" class="kit-primary wide home-cta" data-go="${c.SCREEN_IDS[1]}">${t(c.SCREEN_TABS[1])}</button></div>`
    },
    objects: i => {
      const cmsEvents = (cms && cms.events) || []
      const cmsQuests = (cms && cms.quests) || []
      const cmsTours = (cms && cms.tours) || []
      const featureCard = (item, kind) => {
        const cover = coverOf(item, kind)
        const badges = [`<span class="feature-badge">${kindLabel(kind)}</span>`]
        if (kind === 'event') {
          badges.push(item.is_secret ? `<span class="feature-badge feature-badge--secret">${own.secret}</span>` : item.date ? `<span class="feature-badge">${fmtDate(item.date, lang)}</span>` : '')
        }
        return `<li data-group="${kind}s"><article class="feature-card" data-${kind}="${esc(item.id)}" role="button" tabindex="0">
          <div class="feature-cover" style="background-image:url(${esc(cover)})"><div class="feature-badges">${badges.join('')}</div></div>
          <div class="feature-body">
            <h3 class="feature-title">${esc(item.title)}</h3>
            <p class="feature-desc">${esc(item.description || item.conditions || '')}</p>
            <div class="feature-meta"><span>${kind === 'event' && item.conditions ? esc(item.conditions) : kindLabel(kind)}</span><span class="feature-more">${own.details}</span></div>
          </div>
        </article></li>`
      }
      const cmsEstates = (cms && cms.estates) || []
      const estateCard = (item) => {
        const cover = item.cover || (item.gallery && item.gallery[0]) || ''
        const badges = [`<span class="feature-badge">${own.realty}</span>`]
        if (item.price) badges.push(`<span class="feature-badge feature-badge--price">${esc(item.price)}</span>`)
        return `<li data-group="estates"><article class="feature-card estate-card" data-estate="${esc(item.id)}" role="button" tabindex="0">
          <div class="feature-cover${cover ? '' : ' estate-cover--empty'}" style="background-image:url(${esc(cover)})">${cover ? '' : icon('house')}<div class="feature-badges">${badges.join('')}</div></div>
          <div class="feature-body">
            <h3 class="feature-title">${esc(item.title)}</h3>
            ${item.specs ? `<p class="estate-specs">${esc(item.specs)}</p>` : ''}
            <p class="feature-desc">${esc(item.description || '')}</p>
            <div class="feature-meta"><span>${esc(item.status || '')}</span><span class="feature-more">${own.details}</span></div>
          </div>
        </article></li>`
      }
      const cmsItems = (cms && Array.isArray(cms.items)) ? cms.items : []
      const itemCard = (it) => `<li data-group="all"><article class="feature-card" data-cms-item="${esc(it.id || '')}">
          <div class="feature-cover" style="background-image:url(${esc(it.cover || (it.gallery && it.gallery[0]) || '')})"></div>
          <div class="feature-body"><h3 class="feature-title">${esc(it.title || '')}</h3><p class="feature-desc">${esc(it.description || '')}</p></div>
        </article></li>`
      const replaced = grouped() ? { events: cmsEvents.length > 0, tours: cmsTours.length > 0, quests: cmsQuests.length > 0 } : {}
      const specRows = c.OBJ_IDS.map((id, k) => {
        const g = grouped() ? c.OBJ_GROUPS[k] : 'all'
        if (g !== 'all' && replaced[g]) return '' // replaced by real CMS cards below
        return `<li data-group="${g}"><button type="button" class="kit-choice object" data-pick="${id}">\n${icon(c.OBJ_MARKS[k])}<span><b>${t(c.OBJ_NAMES[k])}</b><small>${t(c.OBJ_NOTES[k])}</small></span></button></li>`
      }).join('')
      const cmsRows = [
        ...cmsEvents.map(e => featureCard(e, 'event')),
        ...cmsTours.map(t => featureCard(t, 'tour')),
        ...cmsQuests.map(q => featureCard(q, 'quest')),
        ...cmsEstates.map(estateCard),
      ].join('')
      return `${head(i)}${filterBar()}<ul class="objects">${cmsItems.map(itemCard).join('')}${cmsRows}${specRows}</ul>`
    },
    info: i => `${head(i)}<ul class="info-list">${c.SLIDE_WORDS.map((w, k) => `<li class="info-block"><h2>${t(w)}</h2><p>${t(c.SLIDE_LINES[k] ?? '')}</p></li>`).join('')}</ul>
<section class="referral-block">
  <h2>${own.invite}</h2>
  <p class="lead">${own.scanQr}</p>
  <img class="qr" src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=8&data=${encodeURIComponent('https://app.t27.ai/apps/goodtime/')}" alt="QR" />
  <button type="button" class="kit-primary wide" data-onboard>${own.startOnboarding}</button>
</section>`,
    form: i => `${head(i)}<form novalidate>${c.FIELD_IDS.map((id, k) => field(id, k)).join('')}\n<button type="submit" class="kit-primary wide">${t(c.SEND)}</button></form><section class="done" hidden tabindex="-1" aria-live="polite"></section>`,
    board: i => `${head(i)}<div class="play"><p class="told" role="status"></p>\n<button type="button" class="kit-primary wide" data-roll>${t(c.ROLL)}</button></div>${board()}`,
    media: i => {
      const sel = ctx && ctx.mediaSelected
      if (sel && sel.kind === 'about') return `${aboutBlock}`
      if (sel) {
        let item
        if (sel.kind === 'event') item = events.find(e => e.id === sel.id)
        else if (sel.kind === 'quest') item = quests.find(q => q.id === sel.id)
        else if (sel.kind === 'tour') item = tours.find(t => t.id === sel.id)
        else if (sel.kind === 'partner') item = partners.find(p => p.id === sel.id)
        else if (sel.kind === 'estate') item = estates.find(e => e.id === sel.id)
        if (!item) return `<p>${own.none || t('Choose an item from the list')}</p><button type="button" class="kit-quiet wide" data-media-back>${own.back}</button>`
        return `${mediaDetail(item, sel.kind)}`
      }
      const allCards = [
        ...events.map(e => ({ ...e, kind: 'event' })),
        ...quests.map(q => ({ ...q, kind: 'quest' })),
        ...tours.map(t => ({ ...t, kind: 'tour' })),
        ...partners.map(p => ({ ...p, kind: 'partner' })),
        ...estates.map(e => ({ ...e, kind: 'estate' }))
      ]
      const team = managers.length ? `<div class="home-block"><h2>${own.managers}</h2><ul class="team-grid">${managers.map(managerCard).join('')}</ul></div>` : ''
      return `${head(i)}${team}${filterBar()}<ul class="objects media-grid">${allCards.map(item => mediaCard(item, item.kind)).join('')}</ul>`
    },
  }
  function field(id, k) {
    const kind = c.FIELD_KINDS[k]
    const name = `<span id="q-${id}" class="ask">${t(c.FIELD_ASKS[k])}${c.FIELD_NEEDED[k] ? '<i aria-hidden="true"> *</i>' : ''}</span>`
    const plain = `id="f-${id}" name="${id}" class="kit-field" aria-labelledby="q-${id}" aria-describedby="e-${id}" placeholder="${t(c.FIELD_HINTS[k])}"`
    const chips = (values, names) => `<div class="chips" role="group" aria-labelledby="q-${id}">${values.map((v, n) => `<button type="button" class="kit-chip" aria-pressed="false" data-field="${id}" data-value="${esc(v)}">${t(names[n])}</button>`).join('')}</div>`
    const body = {
      object: () => {
        const ids = [...c.OBJ_IDS, ...events.map(e => e.id), ...quests.map(q => q.id), ...tours.map(t => t.id)]
        const names = [...c.OBJ_NAMES, ...events.map(e => e.title), ...quests.map(q => q.title), ...tours.map(t => t.title)]
        return chips(ids, names)
      },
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
    return `<div class="board" style="--columns:${c.COLUMNS}"><ol aria-hidden="true">${cells}</ol>\n<svg viewBox="0 0 ${c.COLUMNS * 10} ${c.ROWS * 10}" aria-hidden="true"><defs><marker id="tip" viewBox="0 0 6 6" refX="4" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L6 3L0 6"/></marker></defs>${ways}</svg></div>`
  }

  const aboutBlock = about && about.title ? `<section class="about-block"><div class="about-cover" style="background-image:url(${esc(about.cover || '')})"></div><div class="about-body"><h2>${esc(about.title)}</h2><div class="about-text">${esc(about.text).replace(/\n/g, '<br>')}</div><button type="button" class="kit-quiet wide media-share" data-share="about">${own.share}</button></div></section>` : ''

  const langs = ['en', ...Object.keys(facts || {}).filter(k => k !== 'marks' && k !== 'letters')]
  const langNames = { en: 'English', ru: 'Русский', he: 'עברית' }
  const langLabel = (l) => langNames[l] || l
  // Good Time Agency emblem: a star held in an orbit, with its satellite — the good-time spark.
  const logo = c.ID === 'goodtime' ? `<svg class="gt-logo" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".55"/><path d="M16 7.4c.85 4.8 3.4 7.35 8.2 8.2-4.8.85-7.35 3.4-8.2 8.2-.85-4.8-3.4-7.35-8.2-8.2 4.8-.85 7.35-3.4 8.2-8.2Z" fill="currentColor"/><circle cx="24.9" cy="7.1" r="1.8" fill="currentColor"/></svg>` : ''
  const langControl = `<div class="lang-picker kit-quiet" data-lang-select data-lang="${esc(lang)}" role="group" aria-label="Language">
  <button type="button" class="lang-trigger" data-lang-toggle aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(langLabel(lang))}"><span class="lang-trigger-flag" aria-hidden="true"></span><span class="lang-trigger-name">${esc(langLabel(lang))}</span><span class="lang-caret" aria-hidden="true"></span></button>
  <div class="lang-menu" role="listbox" hidden>${langs.map(l => `<button type="button" class="lang-opt" role="option" data-lang-set="${esc(l)}" aria-selected="${l === lang}" aria-label="${esc(langLabel(l))}"><span class="flag-${esc(l)}" aria-hidden="true"></span><span>${esc(langLabel(l))}</span></button>`).join('')}</div>
</div>`

  return `<div class="plate" aria-hidden="true"><svg class="nn-dust" viewBox="0 0 100 100"></svg></div>
<div class="bar" dir="ltr"><div class="brand">${logo}<b>${esc(c.NAME)}</b></div>${langControl}</div>
<main>${c.SCREEN_IDS.map((id, i) => `<section id="${id}" class="screen screen--${c.SCREEN_KINDS[i]}"${i ? ' hidden' : ''}>${draw[c.SCREEN_KINDS[i]](i)}</section>`).join('')}</main>
<nav class="tabs" aria-label="${esc(c.NAME)}">${tabs}</nav>${filterScript()}
<div class="lightbox" hidden><div class="lb-img" style="background-image:url('')"></div><button type="button" class="lb-nav lb-prev" data-lb-nav="-1" aria-label="${own.back}">‹</button><button type="button" class="lb-nav lb-next" data-lb-nav="1" aria-label="${own.open}">›</button><button type="button" class="kit-quiet" data-media-close-lb>${own.back}</button></div>
<div class="share-modal" hidden><div class="share-card"><h3>${own.share}</h3><div class="share-preview"><div class="share-prev-cover"></div><div class="share-prev-info"><b class="share-prev-title"></b><p class="share-prev-desc"></p><span class="share-prev-url"></span></div></div><p class="share-hint"></p><div class="share-row"><button type="button" class="kit-chip share-tg" data-share-go="tg">${own.shareTg}</button><button type="button" class="kit-chip share-wa" data-share-go="wa">${own.shareWa}</button><button type="button" class="kit-chip share-ig" data-share-go="ig">${own.shareIg}</button></div><div class="share-row"><button type="button" class="kit-quiet wide" data-share-copy>${own.copy}</button><button type="button" class="kit-quiet wide" data-share-save>${own.save}</button></div><button type="button" class="kit-quiet wide" data-share-close>${own.back}</button></div></div>`
}
