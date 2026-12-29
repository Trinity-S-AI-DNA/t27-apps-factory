/**
 * ONE COMMAND: spec -> application in seconds, following specs/factory_graph.t27 and specs/factory_core.t27.
 * Logs every stage to a redacted OPEN TRACE JSONL file (no keys, emails, IPs, or private paths).
 *
 *   node factory/new.mjs <folder> <id> [--accept] [--trace path/to/trace.jsonl]
 *   node factory/new.mjs examples bakery
 */
import { appendFileSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { performance } from 'node:perf_hooks'
import { execFileSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { make } from './build.mjs'
import { compile, load, ROOT, testSpec } from './spec.mjs'

export function redact(value) {
  return String(value ?? '')
    .replace(/\b(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_\w{20,}|sk-[A-Za-z0-9_-]{16,}|nvapi-[A-Za-z0-9_-]{16,}|AKIA[0-9A-Z]{16})\b/g, '<REDACTED_KEY>')
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '<REDACTED_EMAIL>')
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, '<REDACTED_IP>')
    .replace(/\/Users\/[^/\s]+/g, '/Users/<USER>')
}

export function traceEvent(file, ev) {
  const clean = {
    ts: new Date().toISOString(),
    run_id: ev.run_id,
    stage: ev.stage,
    app: ev.app,
    measured_ms: ev.measured_ms,
    bound_ms: ev.bound_ms,
    verdict: ev.verdict,
    redacted: true,
    detail: redact(ev.detail ?? ''),
  }
  mkdirSync(dirname(file), { recursive: true })
  appendFileSync(file, `${JSON.stringify(clean)}\n`)
  return clean
}

export async function runPipeline(dir, id, opts = {}) {
  const began = performance.now()
  const runId = randomBytes(6).toString('hex')
  const tracePath = opts.trace ?? join(ROOT, '.build', 'open-trace.jsonl')
  compile(ROOT, 'factory_core')
  compile(ROOT, 'builder_gate')
  const [core, gate] = [await load('factory_core'), await load('builder_gate')]
  if (!gate.toolAllowed(true, false, true, true)) throw new Error('builder_gate refused factory_new')

  const events = []
  let state = core.ST_SPEC
  const step = async (stage, nextState, boundMs, fn) => {
    const t0 = performance.now()
    let ok = false
    let detail = ''
    let result
    try {
      const out = await fn()
      ok = true
      result = out?.result
      detail = out?.detail ?? 'ok'
    } catch (e) {
      ok = false
      detail = e.message ?? String(e)
    }
    const ms = Math.max(1, Math.round(performance.now() - t0))
    const passed = core.decideM5(true, ok, ms, boundMs)
    state = core.advanceStage(state, nextState, true, ok, ms)
    const ev = traceEvent(tracePath, { run_id: runId, stage, app: id, measured_ms: ms, bound_ms: boundMs, verdict: passed ? 'pass' : 'fail', detail })
    events.push(ev)
    console.log(`${passed ? 'ok  ' : 'RED '} ${stage.padEnd(16)} ${String(ms).padStart(6)} ms / ${boundMs} ms  ${ev.detail}`)
    if (!passed) throw new Error(`stage ${stage} failed closed (state=${state}): ${redact(detail)}`)
    return result
  }

  // Stage 1: t27c_check (ST_SPEC -> ST_CHECKED)
  await step('t27c_check', core.ST_CHECKED, core.BOUND_CHECK_MS, () => {
    const own = testSpec(dir, id)
    if (own.fail !== 0 || own.pass !== own.tests || own.tests < 3)
      throw new Error(`spec tests ${own.pass}/${own.tests}, fail=${own.fail}`)
    return { result: own, detail: `${own.pass}/${own.tests} spec tests pass` }
  })

  // Stage 2: factory_build (ST_CHECKED -> ST_BUILT)
  const builtInfo = await step('factory_build', core.ST_BUILT, core.BOUND_BUILD_MS, async () => {
    const r = await make(dir, id)
    return { result: r, detail: `${r.kb} KB, ${r.lines} lines of spec` }
  })

  // Stage 3: optional browser_accept (ST_BUILT -> ST_ACCEPTED)
  if (opts.accept) {
    await step('browser_accept', core.ST_ACCEPTED, core.BOUND_ACCEPT_MS, () => {
      const out = execFileSync(process.execPath, [join(ROOT, 'tests', 'accept.mjs'), dir, id], { encoding: 'utf8', cwd: ROOT })
      const line = out.trim().split('\n').at(-1)
      return { result: out, detail: line }
    })
  }

  const totalMs = Math.round(performance.now() - began)
  return { runId, id, file: builtInfo.file, kb: builtInfo.kb, totalMs, tracePath, state, events }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2)
  const accept = args.includes('--accept')
  const tIdx = args.indexOf('--trace')
  const trace = tIdx >= 0 ? resolve(args[tIdx + 1]) : undefined
  const pos = args.filter((a, i) => !a.startsWith('--') && !(tIdx >= 0 && i === tIdx + 1))
  const [dir = 'examples', id = 'teahouse'] = pos
  try {
    const r = await runPipeline(resolve(dir), id, { accept, trace })
    console.log(`\nDONE ${r.id}: ${r.file} (${r.kb} KB) in ${r.totalMs} ms | run_id=${r.runId} | trace=${r.tracePath}`)
  } catch (e) {
    console.error(`\nFAILED: ${e.message}`)
    process.exitCode = 1
  }
}
