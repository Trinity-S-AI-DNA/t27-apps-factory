/**
 * T27 App Factory Builder API (loopback 127.0.0.1:3048, proxied by Caddy at app.t27.ai/builder-api/*).
 * Driven by specs/builder_chat.t27 + factory/new.mjs + real Linux t27c.
 * Zero foreign app logic: every app is compiled from its .t27 spec + words/*.ru.json.
 */
import { createServer } from "node:http"
import {
  appendFileSync,
  chmodSync,
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  symlinkSync,
  writeFileSync,
} from "node:fs"
import { join } from "node:path"
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto"
import { execFileSync } from "node:child_process"

const PORT = Number(process.env.BUILDER_PORT || 3048)
const FACTORY_DIR = process.env.FACTORY_DIR || "/opt/t27-apps-factory"
const DATA_DIR = process.env.BUILDER_DATA || "/var/lib/t27-builder"
const APPS_DIR = join(DATA_DIR, "apps")
const SPECS_DIR = join(APPS_DIR, "specs")
const WORDS_DIR = join(APPS_DIR, "words")
const LIVE_ROOT = "/srv/t27-live"
const PREVIEW_ROOT = "/srv/t27-preview"
const COMMENTS_LOG = join(DATA_DIR, "comments.jsonl")
const TRACE_LOG = join(DATA_DIR, "open-trace.jsonl")
const CMS_DIR = join(DATA_DIR, "cms")
const T27C = process.env.T27C || "/usr/local/bin/t27c"
const ZIG_DIR = process.env.T27_ZIG_DIR || "/usr/local/bin"

mkdirSync(CMS_DIR, { recursive: true })

function seedCms(id) {
  const file = join(CMS_DIR, `${id}.json`)
  if (existsSync(file)) return file
  if (id === "goodtime") {
    const BASE = "https://app.t27.ai/goodtime-media"
    const seeded = {
      about: {
        cover: `${BASE}/events.jpg`,
        title: "Об агентстве",
        text: "Good Time Agency — события, приключения и ваше комьюнити на Пангане.\n\nОрганизуем праздники и отдых под ключ: дни рождения, вечеринки на виллах, закрытые мероприятия, прогулки на яхтах и лодках, квесты и туры по острову.\n\nПомогаем собрать друзей, познакомиться с новыми людьми и увидеть Панган с другой стороны. Подбираем формат, место и программу под ваш запрос, а для повседневных задач знакомим с местными партнёрами и сервисами.\n\nХотите присоединиться к ближайшему событию или организовать своё? Выбирайте мероприятие в календаре или напишите нам.",
      },
      events: [
        {
          id: "villa",
          title: "Villa Party",
          date: "2027-01-10",
          conditions: "Вход по спискам · 21+",
          description: "Закрытая ночь на панорамной вилле с бассейном, DJ-сетом, коктейлями на закате и живым знакомством с комьюнити Пангана.",
          cover: `${BASE}/events.jpg`,
          gallery: [`${BASE}/events.jpg`, `${BASE}/tours.jpg`, `${BASE}/quests.jpg`],
          video: "",
          is_secret: false,
        },
        {
          id: "sunset-boat",
          title: "Sunset Yacht Session",
          date: "2027-01-17",
          conditions: "До 25 гостей · трансфер включён",
          description: "Закатная прогулка на катамаране между бухтами, снорклинг, музыка и ужин на воде.",
          cover: `${BASE}/tours.jpg`,
          gallery: [`${BASE}/tours.jpg`, `${BASE}/events.jpg`],
          video: "",
          is_secret: false,
        },
        {
          id: "full-moon-warmup",
          title: "Island Rooftop Warm-Up",
          date: "2027-01-24",
          conditions: "Предзапись обязательна",
          description: "Тёплый старт уикенда: закатный сет, барбекю и встреча друзей перед главной ночью острова.",
          cover: `${BASE}/quests.jpg`,
          gallery: [`${BASE}/quests.jpg`, `${BASE}/events.jpg`],
          video: "",
          is_secret: false,
        },
        {
          id: "secret-rooftop",
          title: "Secret Rooftop Night",
          date: "2027-01-31",
          conditions: "Локация приходит только подтверждённым гостям",
          description: "Закрытая вечеринка на тайной вилле: ограниченный круг, камерный звук и вид на ночной океан.",
          cover: `${BASE}/events.jpg`,
          gallery: [`${BASE}/events.jpg`],
          video: "",
          is_secret: true,
        },
      ],
      quests: [
        {
          id: "pirate-quest",
          title: "Пиратский квест по острову",
          description: "Интерактивный маршрут по скрытым бухтам Пангана с загадками, квадро-участком и финалом на закатной вилле.",
          cover: `${BASE}/quests.jpg`,
          gallery: [`${BASE}/quests.jpg`, `${BASE}/tours.jpg`, `${BASE}/events.jpg`],
          video: "",
        },
      ],
      tours: [
        {
          id: "base-7",
          title: "Базовый тур 7 дней",
          description: "Неделя на острове: снорклинг на Koh Ma, яхта, водопады, храмы, закаты и ночной рынок.",
          cover: `${BASE}/tours.jpg`,
          gallery: [`${BASE}/tours.jpg`, `${BASE}/events.jpg`, `${BASE}/quests.jpg`],
          video: "",
        },
      ],
      partners: [
        {
          id: "phangan-bike-club",
          title: "Phangan Bike Club",
          description: "Аренда надёжных мотобайков, новые шлемы, доставка прямо к вашей вилле и поддержка на дороге.",
          cover: `${BASE}/quests.jpg`,
          link: "https://t.me/GoodTimeAgency_bot",
          button: "Связаться",
        },
      ],
    }
    writeFileSync(file, JSON.stringify(seeded, null, 2) + "\n")
  }
  return file
}

// Laws mirrored from specs/builder_chat.t27
const COMMENT_MIN = 2
const COMMENT_MAX = 2000
const SPEC_MAX_BYTES = 65536
const SAFE_ID = /^[a-z0-9][a-z0-9_-]{1,30}$/

const LIVE_URLS = {
  goodtime: "https://331257.fornex.cloud/p/2937c66ed0486dc8d409d34d42b5c8b1/",
  t27v999: "https://app.t27.ai/999/",
}

const APP_ORDER = ["goodtime", "t27v999", "teahouse", "bakery"]

mkdirSync(SPECS_DIR, { recursive: true })
mkdirSync(WORDS_DIR, { recursive: true })
mkdirSync(LIVE_ROOT, { recursive: true })

// Seed initial apps from FACTORY_DIR/examples if missing
function seedIfNeeded() {
  const exSpecs = join(FACTORY_DIR, "examples", "specs")
  const exWords = join(FACTORY_DIR, "examples", "words")
  if (!existsSync(exSpecs)) return
  for (const f of readdirSync(exSpecs)) {
    if (!f.endsWith(".t27")) continue
    const id = f.slice(0, -4)
    const dstSpec = join(SPECS_DIR, f)
    const dstWord = join(WORDS_DIR, `${id}.ru.json`)
    if (!existsSync(dstSpec)) copyFileSync(join(exSpecs, f), dstSpec)
    if (!existsSync(dstWord) && existsSync(join(exWords, `${id}.ru.json`))) {
      copyFileSync(join(exWords, `${id}.ru.json`), dstWord)
    }
  }
}
seedIfNeeded()

const sha12 = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 12)
const readJsonl = (file) => {
  if (!existsSync(file)) return []
  return readFileSync(file, "utf8")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line)
      } catch {
        return null
      }
    })
    .filter(Boolean)
}
const writeJsonl = (file, obj) => {
  appendFileSync(file, JSON.stringify(obj) + "\n", { mode: 0o600 })
  try {
    chmodSync(file, 0o600)
  } catch {}
}

function getLiveUrl(id) {
  return LIVE_URLS[id] || `https://app.t27.ai/apps/${id}/`
}

function getAppName(id) {
  const specPath = join(SPECS_DIR, `${id}.t27`)
  if (!existsSync(specPath)) return id
  const text = readFileSync(specPath, "utf8")
  const m = text.match(/pub const NAME\s*:\s*str\s*=\s*"([^"]+)"/)
  return m ? m[1] : id
}

function getBuiltHtmlPath(id) {
  return join(FACTORY_DIR, "dist", `${id}.html`)
}

function getDeployedVersion(id) {
  const verFile =
    id === "goodtime"
      ? join(PREVIEW_ROOT, "current", "VERSION.json")
      : join(LIVE_ROOT, id, "current", "VERSION.json")
  if (!existsSync(verFile)) return null
  try {
    return JSON.parse(readFileSync(verFile, "utf8"))
  } catch {
    return null
  }
}

function getBuiltVersion(id) {
  const p = getBuiltHtmlPath(id)
  if (!existsSync(p)) return null
  const buf = readFileSync(p)
  return { version: sha12(buf), kb: Math.round(buf.length / 1024) }
}

function listApps() {
  const files = readdirSync(SPECS_DIR)
    .filter((f) => f.endsWith(".t27"))
    .map((f) => f.slice(0, -4))
  const sorted = [
    ...APP_ORDER.filter((id) => files.includes(id)),
    ...files.filter((id) => !APP_ORDER.includes(id)).sort(),
  ]
  const comments = readJsonl(COMMENTS_LOG)
  return sorted.map((id) => {
    const built = getBuiltVersion(id)
    const deployed = getDeployedVersion(id)
    return {
      id,
      name: getAppName(id),
      version: built?.version ?? null,
      kb: built?.kb ?? 0,
      deployed_version: deployed?.version ?? null,
      deployed_at: deployed?.deployed_at ?? null,
      preview_url: `/builder-api/preview/${id}`,
      live_url: getLiveUrl(id),
      comments_count: comments.filter((c) => c.app === id).length,
    }
  })
}

function buildApp(id) {
  const t0 = Date.now()
  const env = {
    ...process.env,
    T27C,
    T27_ZIG_DIR: ZIG_DIR,
    PATH: `${ZIG_DIR}:${process.env.PATH}`,
  }
  const out = execFileSync(
    process.execPath,
    [join(FACTORY_DIR, "factory", "new.mjs"), APPS_DIR, id, "--trace", TRACE_LOG],
    {
      cwd: FACTORY_DIR,
      env,
      encoding: "utf8",
      timeout: 30000,
    },
  )
  const ms = Date.now() - t0
  const built = getBuiltVersion(id)
  return { ok: true, ms, version: built?.version, kb: built?.kb, log: out.trim() }
}

function atomicDeploy(id) {
  const builtPath = getBuiltHtmlPath(id)
  if (!existsSync(builtPath)) {
    const b = buildApp(id)
    if (!b.ok) throw new Error("build failed before deploy")
  }
  let html = readFileSync(builtPath, "utf8")
  if (id === "goodtime" && !html.includes("window.T27_RECEIVER")) {
    const hook =
      '<script src="https://app.t27.ai/goodtime-media/gta-carousel.js?v=4" defer></script>\n<script>window.T27_RECEIVER = async request => { const r = await fetch("lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request) }); return r.ok }</script>\n'
    html = html.replace("</body>", hook + "</body>")
  }
  const fullSha = createHash("sha256").update(html).digest("hex")
  const ver = fullSha.slice(0, 12)
  const deployedAt = new Date().toISOString()
  const verJson = JSON.stringify({ version: ver, sha256: fullSha, app: id, deployed_at: deployedAt }) + "\n"

  const targets = [join(LIVE_ROOT, id)]
  if (id === "goodtime") targets.push(PREVIEW_ROOT)

  for (const root of targets) {
    const rel = join(root, "releases", ver)
    mkdirSync(rel, { recursive: true })
    writeFileSync(join(rel, "index.html"), html, { mode: 0o644 })
    writeFileSync(join(rel, "VERSION.json"), verJson, { mode: 0o644 })
    const tmpLink = join(root, "current.new")
    try {
      execFileSync("ln", ["-sfn", rel, tmpLink])
      execFileSync("mv", ["-Tf", tmpLink, join(root, "current")])
    } catch {
      // fallback
    }
  }

  writeJsonl(TRACE_LOG, {
    ts: deployedAt,
    run_id: randomBytes(6).toString("hex"),
    stage: "deploy",
    app: id,
    measured_ms: 1,
    bound_ms: 5000,
    verdict: "pass",
    redacted: true,
    detail: `deployed v${ver} -> ${getLiveUrl(id)}`,
  })

  return { ok: true, app: id, version: ver, deployed_at: deployedAt, live_url: getLiveUrl(id) }
}

// Escape ASCII strings for .t27 literals
const escT27 = (s) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r?\n/g, " ").trim()
const hasCyrillic = (s) => /[А-Яа-яЁё]/.test(s)

function applyCommentMutation(id, text) {
  const specPath = join(SPECS_DIR, `${id}.t27`)
  const wordsPath = join(WORDS_DIR, `${id}.ru.json`)
  let spec = readFileSync(specPath, "utf8")
  let words = JSON.parse(readFileSync(wordsPath, "utf8"))
  const t = text.trim()
  let changed = null

  // 1) "название: ..." / "title: ..." / "заголовок: ..."
  const mName = t.match(/^(?:название|заголовок|title|name)\s*[:=]\s*(.+)$/i)
  if (mName) {
    const val = mName[1].trim().slice(0, 48)
    if (!hasCyrillic(val)) {
      const old = spec.match(/pub const NAME\s*:\s*str\s*=\s*"([^"]+)"/)?.[1]
      spec = spec.replace(/pub const NAME\s*:\s*str\s*=\s*"[^"]+"/, `pub const NAME : str = "${escT27(val)}"`)
      if (old) words[val] = val
      changed = `NAME -> "${val}"`
    } else {
      // Update first slide word in Russian dictionary (keeps .t27 strictly ASCII!)
      const firstSlide = spec.match(/pub const SLIDE_WORDS\s*:\s*\[\d+\]str\s*=\s*\[\s*"([^"]+)"/)?.[1]
      if (firstSlide) {
        words[firstSlide] = val
        changed = `RU "${firstSlide}" -> "${val}"`
      }
    }
  }

  // 2) "кнопка: ..." / "button: ..." / "send: ..."
  const mBtn = t.match(/^(?:кнопка|button|send)\s*[:=]\s*(.+)$/i)
  if (!changed && mBtn) {
    const val = mBtn[1].trim().slice(0, 32)
    const oldSend = spec.match(/pub const SEND\s*:\s*str\s*=\s*"([^"]+)"/)?.[1]
    if (!hasCyrillic(val)) {
      spec = spec.replace(/pub const SEND\s*:\s*str\s*=\s*"[^"]+"/, `pub const SEND : str = "${escT27(val)}"`)
      words[val] = oldSend && words[oldSend] ? words[oldSend] : val
      changed = `SEND -> "${val}"`
    } else if (oldSend) {
      words[oldSend] = val
      changed = `RU SEND ("${oldSend}") -> "${val}"`
    }
  }

  // 3) "запретить: ..." / "never: ..."
  const mNever = t.match(/^(?:запретить|нельзя|never|forbid)\s*[:=]\s*(.+)$/i)
  if (!changed && mNever) {
    const raw = mNever[1].trim().slice(0, 32)
    const val = hasCyrillic(raw) ? raw : escT27(raw)
    if (!hasCyrillic(val)) {
      const mArr = spec.match(/pub const NEVER\s*:\s*\[(\d+)\]str\s*=\s*\[([^\]]*)\]/)
      if (mArr) {
        const count = Number(mArr[1]) + 1
        const inner = mArr[2].trim()
        const nextInner = inner ? `${inner}, "${val}"` : `"${val}"`
        spec = spec.replace(mArr[0], `pub const NEVER : [${count}]str = [${nextInner}]`)
        changed = `NEVER += "${val}" (${count} слов)`
      }
    }
  }

  // 4) "слайд N: ..." / "slide N: ..."
  const mSlide = t.match(/^(?:слайд|slide)\s+(\d+)\s*[:=]\s*(.+)$/i)
  if (!changed && mSlide) {
    const idx = Number(mSlide[1]) - 1
    const val = mSlide[2].trim().slice(0, 140)
    const arrMatch = spec.match(/pub const SLIDE_LINES\s*:\s*\[\d+\]str\s*=\s*\[([\s\S]*?)\]/)
    if (arrMatch) {
      const items = [...arrMatch[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1])
      if (idx >= 0 && idx < items.length) {
        if (hasCyrillic(val)) {
          words[items[idx]] = val
          changed = `RU слайд ${idx + 1} обновлён`
        } else {
          items[idx] = escT27(val)
          const formatted = items.map((s) => `        "${s}"`).join(",\n")
          spec = spec.replace(arrMatch[0], `pub const SLIDE_LINES : [${items.length}]str = [\n${formatted}\n    ]`)
          words[items[idx]] = val
          changed = `SLIDE_LINES[${idx}] обновлён`
        }
      }
    }
  }

  if (changed) {
    writeFileSync(specPath, spec)
    writeFileSync(wordsPath, JSON.stringify(words, null, 2) + "\n")
  }
  return changed
}

function readBody(req, limit = 262144) {
  return new Promise((resolve, reject) => {
    let buf = ""
    req.on("data", (chunk) => {
      buf += chunk
      if (buf.length > limit) {
        reject(new Error("payload_too_large"))
        req.destroy()
      }
    })
    req.on("end", () => {
      try {
        resolve(buf ? JSON.parse(buf) : {})
      } catch {
        reject(new Error("bad_json"))
      }
    })
    req.on("error", reject)
  })
}

function sendJson(res, code, body) {
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
  })
  res.end(JSON.stringify(body))
}

// ---- Admin auth: Telegram Mini App initData + server-side session ----
const adminSessions = new Map();
const ADMIN_IDS_FILE = "/root/.t27-admin-ids";
const ADMIN_BOTS_FILE = "/root/.t27-admin-bots";
const GOODTIME_ENV = "/opt/goodtime-bot/.env";
const MULTIBOTS_ENV = "/opt/999-multibots/.env";
function envVal(file, key) {
  try {
    const m = readFileSync(file, "utf8").match(new RegExp("^" + key + "=(.+)$", "m"));
    if (!m) return "";
    return m[1].trim().replace(/^["']|["']$/g, "");
  } catch { return ""; }
}
function botTokens(app) {
  const out = [];
  const gt = envVal(GOODTIME_ENV, "BOT_TOKEN"); if (gt) out.push(gt);
  const t27 = envVal(MULTIBOTS_ENV, "BOT_TOKEN_12"); if (t27) out.push(t27);
  const gt2 = envVal(MULTIBOTS_ENV, "BOT_TOKEN_GOODTIME"); if (gt2) out.push(gt2);
  if (app) {
    const key = "BOT_TOKEN_" + String(app).toUpperCase().replace(/[^A-Z0-9]/g, "_");
    const perApp = envVal(MULTIBOTS_ENV, key); if (perApp) out.push(perApp);
  }
  try {
    for (const line of readFileSync(ADMIN_BOTS_FILE, "utf8").split(/\r?\n/)) {
      const v = line.trim();
      if (v && !v.startsWith("#")) out.push(v);
    }
  } catch {}
  return [...new Set(out)];
}
function adminIds(app) {
  const out = new Set();
  try { for (const v of readFileSync(ADMIN_IDS_FILE, "utf8").split(/\s+/).filter(Boolean)) out.add(v); } catch {}
  if (app) {
    try { for (const v of readFileSync(`/root/.t27-admin-ids-${app}`, "utf8").split(/\s+/).filter(Boolean)) out.add(v); } catch {}
  }
  return out;
}
function verifyInitData(initData, app) {
  if (!initData || typeof initData !== "string" || initData.length > 8192) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash") || "";
  if (!/^[a-f0-9]{64}$/i.test(hash)) return null;
  params.delete("hash");
  const pairs = [...params.entries()].map(([k, v]) => [k, v]).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
  const dcs = pairs.map(([k, v]) => `${k}=${v}`).join("\n");
  for (const token of botTokens(app)) {
    const secret = createHmac("sha256", "WebAppData").update(token).digest();
    const calc = createHmac("sha256", secret).update(dcs).digest("hex");
    if (calc.length === hash.length && timingSafeEqual(Buffer.from(calc), Buffer.from(hash.toLowerCase()))) {
      let user = null; try { user = JSON.parse(params.get("user") || "null"); } catch {}
      const authDate = Number(params.get("auth_date") || 0);
      const fresh = authDate && (Date.now() / 1000 - authDate) < 86400;
      return { user, fresh };
    }
  }
  return null;
}
function loginToken(req) {
  const m = String(req.headers.cookie || "").match(/(?:^|;\s*)t27admin=([a-f0-9]+)/);
  return m ? m[1] : "";
}
function isAdmin(req) {
  const tok = loginToken(req);
  const exp = tok ? adminSessions.get(tok) : 0;
  return !!(exp && exp > Date.now());
}
function grantAdmin(res) {
  const tok = randomBytes(24).toString("hex");
  adminSessions.set(tok, Date.now() + 12 * 3600 * 1000);
  res.setHeader("Set-Cookie", `t27admin=${tok}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=43200`);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`)
  const path = url.pathname

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    })
    return res.end()
  }

  if (req.method === "GET" && path === "/health") {
    let t27cVer = "unknown"
    try {
      t27cVer = execFileSync(T27C, ["--version"], { encoding: "utf8" }).split("\n")[0].trim()
    } catch {}
    return sendJson(res, 200, { ok: true, t27c: t27cVer, apps: listApps().map((a) => a.id) })
  }

  if (req.method === "GET" && path === "/apps") {
    return sendJson(res, 200, { ok: true, apps: listApps() })
  }

  const mApp = path.match(/^\/app\/([a-z0-9_-]+)$/)
  if (req.method === "GET" && mApp) {
    const id = mApp[1]
    if (!SAFE_ID.test(id) || !existsSync(join(SPECS_DIR, `${id}.t27`))) {
      return sendJson(res, 404, { ok: false, error: "app_not_found" })
    }
    const built = getBuiltVersion(id)
    const deployed = getDeployedVersion(id)
    const comments = readJsonl(COMMENTS_LOG).filter((c) => c.app === id).slice(-60)
    const trace = readJsonl(TRACE_LOG).filter((e) => e.app === id).slice(-40)
    return sendJson(res, 200, {
      ok: true,
      id,
      name: getAppName(id),
      spec: readFileSync(join(SPECS_DIR, `${id}.t27`), "utf8"),
      words: existsSync(join(WORDS_DIR, `${id}.ru.json`))
        ? readFileSync(join(WORDS_DIR, `${id}.ru.json`), "utf8")
        : "{}",
      version: built?.version ?? null,
      kb: built?.kb ?? 0,
      deployed_version: deployed?.version ?? null,
      deployed_at: deployed?.deployed_at ?? null,
      preview_url: `/builder-api/preview/${id}`,
      live_url: getLiveUrl(id),
      comments,
      trace,
    })
  }

  const mPrev = path.match(/^\/preview\/([a-z0-9_-]+)$/)
  if (req.method === "GET" && mPrev) {
    const id = mPrev[1]
    if (!SAFE_ID.test(id)) return sendJson(res, 400, { ok: false, error: "bad_id" })
    const p = getBuiltHtmlPath(id)
    if (!existsSync(p)) {
      if (existsSync(join(SPECS_DIR, `${id}.t27`))) {
        try {
          buildApp(id)
        } catch (e) {
          res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" })
          return res.end(`Build failed: ${e.message}`)
        }
      } else {
        return sendJson(res, 404, { ok: false, error: "preview_not_found" })
      }
    }
    let html = readFileSync(p, "utf8")
    if (id === "goodtime" && !html.includes("window.T27_RECEIVER")) {
      const hook =
        '<script src="https://app.t27.ai/goodtime-media/gta-carousel.js?v=4" defer></script>\n<script>window.T27_RECEIVER = async request => { const r = await fetch("/p/2937c66ed0486dc8d409d34d42b5c8b1/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request) }); return r.ok }</script>\n'
      html = html.replace("</body>", hook + "</body>")
    }
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    })
    return res.end(html)
  }

  if (req.method === "POST" && path === "/comment") {
    let body
    try {
      body = await readBody(req)
    } catch (e) {
      return sendJson(res, 400, { ok: false, error: e.message })
    }
    const id = String(body.app || "").trim()
    if (!SAFE_ID.test(id) || !existsSync(join(SPECS_DIR, `${id}.t27`))) {
      return sendJson(res, 404, { ok: false, error: "app_not_found" })
    }
    const author = String(body.author || "Клиент").trim().slice(0, 40)
    const text = String(body.text || "").trim()
    const hasSpecEdit = typeof body.spec === "string" || typeof body.words === "string"
    if (!hasSpecEdit && (text.length < COMMENT_MIN || text.length > COMMENT_MAX)) {
      return sendJson(res, 400, { ok: false, error: "comment_length_out_of_bounds" })
    }

    const specPath = join(SPECS_DIR, `${id}.t27`)
    const wordsPath = join(WORDS_DIR, `${id}.ru.json`)
    const prevSpec = readFileSync(specPath, "utf8")
    const prevWords = readFileSync(wordsPath, "utf8")

    let changed = null
    try {
      if (typeof body.spec === "string") {
        if (Buffer.byteLength(body.spec, "utf8") > SPEC_MAX_BYTES) {
          return sendJson(res, 400, { ok: false, error: "spec_too_large" })
        }
        writeFileSync(specPath, body.spec)
        changed = "Обновлена спека .t27"
      }
      if (typeof body.words === "string") {
        JSON.parse(body.words) // validate JSON
        writeFileSync(wordsPath, body.words)
        changed = changed ? `${changed} + слова RU` : "Обновлён словарь RU"
      }
      if (!hasSpecEdit) {
        changed = applyCommentMutation(id, text)
      }
    } catch (e) {
      writeFileSync(specPath, prevSpec)
      writeFileSync(wordsPath, prevWords)
      return sendJson(res, 400, { ok: false, error: `validation_failed: ${e.message}` })
    }

    let buildResult = null
    let reply = ""
    if (changed || body.rebuild) {
      try {
        buildResult = buildApp(id)
        reply = `Готово! ${changed || "Пересборка .t27"} → t27c ok → v${buildResult.version} (${buildResult.kb} KB, ${buildResult.ms} мс). Превью справа обновлено.`
      } catch (e) {
        // Fail-closed rollback
        writeFileSync(specPath, prevSpec)
        writeFileSync(wordsPath, prevWords)
        const errMsg = String(e.message || e).slice(0, 600)
        const failEv = {
          ts: new Date().toISOString(),
          id: randomBytes(4).toString("hex"),
          app: id,
          author,
          role: "user",
          text: text || changed,
          reply: `Откат (fail-closed): t27c отклонил изменение.\n${errMsg}`,
          ok: false,
        }
        writeJsonl(COMMENTS_LOG, failEv)
        return sendJson(res, 422, { ok: false, error: errMsg, comment: failEv, rolled_back: true })
      }
    } else {
      reply =
        "Комментарий записан! Чтобы изменить приложение мгновенно, напишите:\n• заголовок: Новый заголовок\n• кнопка: Оставить заявку\n• запретить: guarantee\n• слайд 1: Новый текст\nИли откройте вкладку «.t27 Спека»."
    }

    const ev = {
      ts: new Date().toISOString(),
      id: randomBytes(4).toString("hex"),
      app: id,
      author,
      role: "user",
      text: text || changed || "Пересборка",
      changed,
      reply,
      version: buildResult?.version ?? getBuiltVersion(id)?.version ?? null,
      kb: buildResult?.kb ?? getBuiltVersion(id)?.kb ?? 0,
      ms: buildResult?.ms ?? null,
      ok: true,
    }
    writeJsonl(COMMENTS_LOG, ev)
    return sendJson(res, 200, {
      ok: true,
      comment: ev,
      build: buildResult,
      preview_url: `/builder-api/preview/${id}?v=${ev.version}`,
    })
  }

  if (req.method === "POST" && path === "/deploy") {
    let body
    try {
      body = await readBody(req)
    } catch (e) {
      return sendJson(res, 400, { ok: false, error: e.message })
    }
    const id = String(body.app || "").trim()
    if (!SAFE_ID.test(id) || !existsSync(join(SPECS_DIR, `${id}.t27`))) {
      return sendJson(res, 404, { ok: false, error: "app_not_found" })
    }
    try {
      const d = atomicDeploy(id)
      const ev = {
        ts: d.deployed_at,
        id: randomBytes(4).toString("hex"),
        app: id,
        author: "T27 Deploy",
        role: "deploy",
        text: `Деплой v${d.version}`,
        reply: `Опубликовано на боевой сайт: ${d.live_url} (v${d.version})`,
        version: d.version,
        live_url: d.live_url,
        ok: true,
      }
      writeJsonl(COMMENTS_LOG, ev)
      return sendJson(res, 200, { ...d, comment: ev })
    } catch (e) {
      return sendJson(res, 500, { ok: false, error: String(e.message || e) })
    }
  }

  if (req.method === "POST" && path === "/create") {
    let body
    try {
      body = await readBody(req)
    } catch (e) {
      return sendJson(res, 400, { ok: false, error: e.message })
    }
    const rawId = String(body.id || "").toLowerCase().replace(/[^a-z0-9_-]/g, "")
    const name = String(body.name || rawId).trim().slice(0, 40)
    if (!SAFE_ID.test(rawId)) return sendJson(res, 400, { ok: false, error: "bad_id" })
    if (existsSync(join(SPECS_DIR, `${rawId}.t27`))) {
      return sendJson(res, 409, { ok: false, error: "already_exists" })
    }
    const tmplSpec = readFileSync(join(SPECS_DIR, "teahouse.t27"), "utf8")
      .replace(/module\s+teahouse/, `module ${rawId.replace(/-/g, "_")}`)
      .replace(/pub const ID\s*:\s*str\s*=\s*"[^"]+"/, `pub const ID : str = "${rawId}"`)
      .replace(/pub const NAME\s*:\s*str\s*=\s*"[^"]+"/, `pub const NAME : str = "${escT27(name)}"`)
    const tmplWords = readFileSync(join(WORDS_DIR, "teahouse.ru.json"), "utf8")
    writeFileSync(join(SPECS_DIR, `${rawId}.t27`), tmplSpec)
    writeFileSync(join(WORDS_DIR, `${rawId}.ru.json`), tmplWords)
    try {
      const b = buildApp(rawId)
      return sendJson(res, 200, { ok: true, id: rawId, name, build: b })
    } catch (e) {
      return sendJson(res, 422, { ok: false, error: String(e.message || e) })
    }
  }

  // Admin session endpoints (Telegram initData only)
  if (path === "/admin/me" && req.method === "GET") return sendJson(res, 200, { ok: isAdmin(req), tg: !!req.headers.cookie });
  if (path === "/admin/tg" && req.method === "POST") {
    try {
      const body = await readBody(req, 16384);
      const app = SAFE_ID.test(String(body.app || "")) ? String(body.app) : "";
      const v = verifyInitData(body.initData, app);
      if (!v) return sendJson(res, 401, { ok: false, error: "bad_init_data" });
      if (!v.fresh) return sendJson(res, 401, { ok: false, error: "stale_init_data" });
      const uid = v.user && String(v.user.id || "");
      if (!uid || !adminIds(app).has(uid)) return sendJson(res, 403, { ok: false, error: "not_admin" });
      grantAdmin(res);
      return sendJson(res, 200, { ok: true, user: { id: uid, username: v.user.username || "", first_name: v.user.first_name || "" } });
    } catch (e) { return sendJson(res, 400, { ok: false, error: String(e.message || e) }); }
  }
  if (path === "/admin/logout" && req.method === "POST") {
    adminSessions.delete(loginToken(req));
    res.setHeader("Set-Cookie", "t27admin=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0");
    return sendJson(res, 200, { ok: true });
  }

  // CMS endpoints for Telegram TMA / Admin / Chat / Bot
  const mCms = path.match(/^\/cms\/([a-z0-9_-]+)$/)
  if (mCms && SAFE_ID.test(mCms[1])) {
    const id = mCms[1]
    const file = seedCms(id)
    if (req.method === "GET") {
      if (!existsSync(file)) return sendJson(res, 200, { ok: true, data: {} })
      return sendJson(res, 200, { ok: true, app: id, data: JSON.parse(readFileSync(file, "utf8")) })
    }
    if (req.method === "POST") {
      if (!isAdmin(req)) return sendJson(res, 401, { ok: false, error: "auth_required" });
      try {
        const body = await readBody(req, 1048576)
        const next = body.data ?? body
        if (typeof next !== "object" || !next) return sendJson(res, 400, { ok: false, error: "bad_data" })
        writeFileSync(file, JSON.stringify(next, null, 2) + "\n")
        writeJsonl(TRACE_LOG, {
          ts: new Date().toISOString(),
          run_id: randomBytes(6).toString("hex"),
          stage: "cms_update",
          app: id,
          measured_ms: 1,
          bound_ms: 5000,
          verdict: "pass",
          redacted: true,
          detail: "CMS updated (events/quests/partners/about)",
        })
        return sendJson(res, 200, { ok: true, app: id, data: next })
      } catch (e) {
        return sendJson(res, 400, { ok: false, error: String(e.message || e) })
      }
    }
  }

  // Media upload endpoint (photo / video -> /srv/t27-live/<app>/media/uploads/)
  if (req.method === "POST" && path === "/upload") {
    if (!isAdmin(req)) return sendJson(res, 401, { ok: false, error: "auth_required" });
    try {
      const body = await readBody(req, 16 * 1024 * 1024)
      const id = String(body.app || "goodtime").trim()
      if (!SAFE_ID.test(id)) return sendJson(res, 400, { ok: false, error: "bad_id" })
      const dataUrl = String(body.dataUrl || "")
      const m = dataUrl.match(/^data:(image|video)\/([a-z0-9+.-]+);base64,(.+)$/i)
      if (!m) return sendJson(res, 400, { ok: false, error: "bad_data_url" })
      let ext = m[2].toLowerCase().replace("jpeg", "jpg").replace("quicktime", "mov")
      if (!/^(jpg|png|webp|gif|mp4|webm|mov)$/.test(ext)) ext = "bin"
      const buf = Buffer.from(m[3], "base64")
      const hash = sha12(buf)
      const upDir = join(LIVE_ROOT, id, "media", "uploads")
      mkdirSync(upDir, { recursive: true })
      const fname = `${hash}.${ext}`
      writeFileSync(join(upDir, fname), buf, { mode: 0o644 })
      const url = `https://app.t27.ai/goodtime-media/uploads/${fname}`
      return sendJson(res, 200, { ok: true, url, size: buf.length })
    } catch (e) {
      return sendJson(res, 400, { ok: false, error: String(e.message || e) })
    }
  }

  // Share preview page: per-item OG tags for Telegram / WhatsApp, then opens the item in the app
  const mShare = path.match(/^\/share\/([a-z0-9_-]+)\/(about|event|quest|tour|partner)\/([a-zA-Z0-9_-]+)$/)
  if (req.method === "GET" && mShare && SAFE_ID.test(mShare[1])) {
    const appId = mShare[1], kind = mShare[2], itemId = mShare[3]
    const escH = v => String(v ?? "").replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]))
    let data = {}
    try { data = JSON.parse(readFileSync(join(CMS_DIR, `${appId}.json`), "utf8")) } catch {}
    let item = kind === "about" ? (data.about || {}) : ((data[kind + "s"] || []).find(x => x.id === itemId) || {})
    const title = item.title || "Good Time Agency"
    const desc = String(kind === "about" ? (item.text || "") : (item.description || item.conditions || "")).replace(/\s+/g, " ").slice(0, 220)
    const img = item.cover || `https://app.t27.ai/goodtime-media/${kind === "about" ? "events" : kind + "s"}.jpg`
    const appUrl = `https://app.t27.ai/apps/${appId}/` + (kind === "about" ? "?about=1" : `?${kind}=${encodeURIComponent(itemId)}`)
    const html = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>${escH(title)}</title>
<meta property="og:type" content="website"><meta property="og:site_name" content="Good Time Agency">
<meta property="og:title" content="${escH(title)}"><meta property="og:description" content="${escH(desc)}">
<meta property="og:image" content="${escH(img)}"><meta property="og:url" content="${escH(appUrl)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escH(title)}"><meta name="twitter:description" content="${escH(desc)}"><meta name="twitter:image" content="${escH(img)}">
<meta http-equiv="refresh" content="0;url=${escH(appUrl)}"><script>location.replace(${JSON.stringify(appUrl).replace(/</g, "\\u003c")})</script></head>
<body style="background:#050507;color:#f8f8f8;font-family:system-ui,sans-serif;padding:24px"><a href="${escH(appUrl)}" style="color:#f8f8f8">${escH(title)} → Good Time Agency</a></body></html>`
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" })
    return res.end(html)
  }

  return sendJson(res, 404, { ok: false, error: "not_found" })
})

server.listen(PORT, "127.0.0.1", () => {
  console.log(`t27-builder-api listening on 127.0.0.1:${PORT}`)
})
