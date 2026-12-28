/** No secret and no hidden character in what is committed: node tests/scan.mjs */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const SECRET = [/gh[pousr]_[A-Za-z0-9]{30,}/, /github_pat_\w{30,}/, /sk-[A-Za-z0-9_-]{24,}/, /AKIA[0-9A-Z]{16}/, /\b\d{8,10}:AA[\w-]{30,}/, /-----BEGIN [A-Z ]*PRIVATE KEY/]
const HIDDEN = /[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/
export const faults = text => [...SECRET.filter(r => r.test(text)).map(() => 'looks like a secret'), ...(HIDDEN.test(text) ? ['has a hidden character'] : [])]

if (import.meta.url === `file://${process.argv[1]}`) {
  const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(f => f && !/\.(woff2|png)$/.test(f))
  const bad = files.flatMap(f => faults(readFileSync(f, 'utf8')).map(w => `${f}: ${w}`))
  console.log(bad.length ? bad.join('\n') : `${files.length} files: no secret, no hidden character`)
  process.exitCode = bad.length ? 1 : 0
}
