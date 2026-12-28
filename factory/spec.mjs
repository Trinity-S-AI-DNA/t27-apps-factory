/** A spec as a program can use it: its constants and its own functions, compiled. No rule is written here. */
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const TOOLS = join(homedir(), '.t27-crew/tools')
const T27C = process.env.T27C || join(TOOLS, 't27c')
const ZIG = process.env.T27_ZIG_DIR || join(TOOLS, 'zig')
const env = { ...process.env, T27C, T27_ZIG_DIR: ZIG, PATH: `${ZIG}:${process.env.PATH}` }

/** Writes <out>/<id>.gen.ts and, when the spec has functions, <out>/<id>.logic.ts. */
export function compile(dir, id, out = join(ROOT, '.build')) {
  mkdirSync(out, { recursive: true })
  const source = join(dir, 'specs', `${id}.t27`)
  const text = readFileSync(source, 'utf8')
  writeFileSync(join(out, `${id}.gen.ts`), execFileSync(T27C, ['gen-ts', source], { encoding: 'utf8', env }))
  if (/^\s*pub fn /m.test(text))
    execFileSync(process.execPath, [join(ROOT, 'factory/t27-logic.mjs'), dir, id, `--out=${out}`], { env, stdio: 'pipe' })
  else writeFileSync(join(out, `${id}.logic.ts`), 'export {}\n')
  return { id, text, tests: (text.match(/^\s*test "/gm) || []).length }
}

/** The compiled spec inside this process. */
export async function load(id, out = join(ROOT, '.build')) {
  const made = await build({
    stdin: { contents: `export * from './${id}.gen'; export * from './${id}.logic'`, resolveDir: out, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'error',
  })
  return import(`data:text/javascript;base64,${Buffer.from(made.outputFiles[0].text).toString('base64')}`)
}

/** Runs the spec's own tests. The verdict is the table, never the exit code. */
export function testSpec(dir, id) {
  const said = execFileSync(T27C, ['test-report', join(dir, 'specs', `${id}.t27`)], { encoding: 'utf8', env })
  const n = name => Number(said.match(new RegExp(`^\\s*${name}\\s+(\\d+)`, 'm'))?.[1] ?? NaN)
  return { tests: n('tests'), pass: n('pass'), fail: n('FAIL') }
}
