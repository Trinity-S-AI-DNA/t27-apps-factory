/** No secret, hidden character, or deny-listed client name in committed files: node tests/scan.mjs */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

const SECRET = [
  /gh[pousr]_[A-Za-z0-9]{30,}/,
  /github_pat_\w{30,}/,
  /sk-[A-Za-z0-9_-]{24,}/,
  /nvapi-[A-Za-z0-9_-]{20,}/,
  /AKIA[0-9A-Z]{16}/,
  /\b\d{8,10}:AA[\w-]{30,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY/,
]
const HIDDEN = /[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/

/** Optional deny-list from T27_CLIENT_DENYLIST (comma-separated) or gitignored .client-denylist. */
export function loadDenylist(file = '.client-denylist') {
  const raw = [
    ...(process.env.T27_CLIENT_DENYLIST ?? '').split(','),
    ...(existsSync(file) ? readFileSync(file, 'utf8').split(/\r?\n/) : []),
  ]
  return [...new Set(raw.map(s => s.trim().toLowerCase()).filter(s => s && !s.startsWith('#')))]
}

export const faults = (text, denylist = []) => {
  const lower = text.toLowerCase()
  return [
    ...SECRET.filter(r => r.test(text)).map(() => 'looks like a secret'),
    ...(HIDDEN.test(text) ? ['has a hidden character'] : []),
    ...denylist.filter(term => lower.includes(term)).map(() => 'mentions a deny-listed client'),
  ]
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const denylist = loadDenylist()
  const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(f => f && !/\.(woff2|png|mp4)$/.test(f))
  const bad = files.flatMap(f => faults(readFileSync(f, 'utf8'), denylist).map(w => `${f}: ${w}`))
  const note = denylist.length ? `denylist (${denylist.length} terms) clean` : 'no denylist configured'
  console.log(bad.length ? bad.join('\n') : `${files.length} files: no secret, no hidden character, ${note}`)
  process.exitCode = bad.length ? 1 : 0
}
