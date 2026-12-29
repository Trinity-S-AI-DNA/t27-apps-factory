/**
 * THE BRAND-LEAK GATE: no build, and no ported screen spec, may speak another client's name.
 * Every client build (dist/<client>.html) is scanned against a per-build deny-list made of all the
 * OTHER clients' brand tokens, case-insensitive, plus nvapi- keys. A build that carries a foreign
 * brand fails: the scanner returns the fault, the CLI and the tests exit red. Run: node tests/brand-scan.mjs
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT } from '../factory/spec.mjs'

/** Brand tokens per client, as they must NEVER appear in another client's build. Lowercase here. */
export const BRANDS = {
  givel: ['giveltier', 'givel'],
  goodtime: ['goodtime', 'good time'],
  leela: ['leela'],
  teahouse: ['teahouse', 'чай'],
}

/** Matches a NVIDIA API key: a bare prefix alone is not a key, so the tail must be real. */
export const NVAPI = /nvapi-[A-Za-z0-9_-]{20,}/

/** The deny-list for one build: every token of every other client, lowercased. */
export const denylistFor = (id, brands = BRANDS) =>
  [...new Set(Object.entries(brands).filter(([c]) => c !== id).flatMap(([, ts]) => ts.map(t => t.toLowerCase())))]

/** Faults in one text under one deny-list: foreign brand tokens and nvapi- keys. Case-insensitive. */
export const faults = (text, denylist = []) => {
  const lower = String(text).toLowerCase()
  return [
    ...(NVAPI.test(text) ? ['carries an nvapi- key'] : []),
    ...[...new Set(denylist.filter(term => term && lower.includes(term)))]
      .map(term => `carries a foreign brand token "${term}"`),
  ]
}

/** Scan one build file: text, its client id, its deny-list. */
export const scanBuild = (text, id) => faults(text, denylistFor(id))

/** Scan every build in a dist folder: one report per <id>.html, by name. */
export const scanDist = (distDir = join(ROOT, 'dist')) => {
  const files = existsSync(distDir) ? readdirSync(distDir).filter(f => f.endsWith('.html')).sort() : []
  return files.map(f => ({ file: f, id: f.slice(0, -'.html'.length), faults: scanBuild(readFileSync(join(distDir, f), 'utf8'), f.slice(0, -'.html'.length)) }))
}

/** The ported screen specs: every one of them, under every client's deny-list. */
export const SCREEN_IDS = ['quests', 'events', 'game', 'guest-card']
export const SCREENS_DIR = join(ROOT, 'specs', 'screens')
export const scanScreenSpecs = (specsDir = join(SCREENS_DIR, 'specs')) => {
  const ids = existsSync(specsDir) ? readdirSync(specsDir).filter(f => f.endsWith('.t27')).map(f => f.slice(0, -'.t27'.length)).sort() : []
  const foreign = [...new Set(Object.values(BRANDS).flatMap(ts => ts.map(t => t.toLowerCase())))]
  return ids.map(id => ({ file: `${id}.t27`, faults: faults(readFileSync(join(specsDir, `${id}.t27`), 'utf8'), foreign) }))
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const builds = scanDist()
  const specs = scanScreenSpecs()
  const bad = [
    ...builds.flatMap(r => r.faults.map(w => `${r.file}: ${w}`)),
    ...specs.flatMap(r => r.faults.map(w => `specs/screens/specs/${r.file}: ${w}`)),
  ]
  const line = bad.length
    ? bad.join('\n')
    : `${builds.length} builds + ${specs.length} screen specs: no foreign brand, no nvapi- key (deny-list ${Object.keys(BRANDS).length} clients)`
  console.log(line)
  process.exitCode = bad.length ? 1 : 0
}
