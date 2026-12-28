/**
 * IS THE ACCEPTANCE ABLE TO SAY NO? The factory is broken on purpose in a copy, the example is built and accepted
 * there, and the acceptance has to turn red at the line that is named: node tests/mutants.mjs [part of a name]
 */
import { execFile } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ROOT } from '../factory/spec.mjs'

const MUTANTS = [
  ['a hidden answer travels', 'specs/factory.t27', 'return shown and filled;', 'return filled;', /RED +a hidden answer does not travel/],
  ['"sent" without a receiver', 'specs/factory.t27', 'return has_receiver and receiver_said_yes;', 'return true;', /RED +without a receiver/],
  ['a day in the past is taken', 'specs/factory.t27', 'return days_from_today >= 0 and ', 'return ', /RED +a day in the past/],
  ['the button is too low for a finger', 'app/app.css', '.wide { width: 100%; min-height: 52px;', '.wide { width: 100%; min-height: 0 !important; height: 38px;', /RED .*nothing is cut, small/],
  ['the page is wider than the phone', 'app/app.css', '.object { font-family', '.object { min-width: 460px; font-family', /RED .*wider than the phone/],
  ['the grains do not fly', 'app/app.js', 'void fly(first(id))', 'void 0', /RED +the grains fly/],
  ['words vanish without particles', 'app/app.css', '.is-still .slides article { grid-area: auto; opacity: 1; }', '.is-still .slides article { display: none; }', /RED .*every word is plain text/],
  ['what is written becomes markup', 'app/app.js', '${esc(answered(id))}', '${answered(id)}', /RED +what a person writes/],
]
const run = (cwd, args) => new Promise(done => execFile(process.execPath, args, { cwd, timeout: 60000 }, (e, out, err) => done(out + err)))

async function one([name, path, from, to, wants]) {
  const dir = mkdtempSync(join(tmpdir(), 't27-factory-'))
  for (const part of ['specs', 'factory', 'app', 'kit', 'tests', 'examples', 'package.json']) cpSync(join(ROOT, part), join(dir, part), { recursive: true })
  symlinkSync(join(ROOT, 'node_modules'), join(dir, 'node_modules'))
  const text = readFileSync(join(dir, path), 'utf8')
  if (!text.includes(from)) return [name, 'STALE: the place is not there any more']
  writeFileSync(join(dir, path), text.replace(from, to))
  const built = await run(dir, ['factory/build.mjs', 'examples'])
  if (!/KB/.test(built)) return [name, `did not build: ${built.slice(0, 200)}`]
  const said = await run(dir, ['tests/accept.mjs', 'examples', 'teahouse'])
  return [name, wants.test(said) ? 'caught' : `MISSED ${said.split('\n').filter(l => l.startsWith('RED')).join(' | ') || 'nothing is red'}`]
}
let missed = 0
const wait = MUTANTS.filter(([name]) => name.includes(process.argv[2] ?? ''))
await Promise.all([1, 2, 3].map(async () => {
  while (wait.length) {
    const [name, verdict] = await one(wait.shift())
    if (verdict !== 'caught') missed++
    console.log(`${verdict === 'caught' ? 'ok  ' : 'RED '} ${name}: ${verdict}`)
  }
}))
process.exitCode = missed ? 1 : 0
